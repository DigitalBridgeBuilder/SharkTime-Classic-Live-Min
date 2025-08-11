import { NextResponse } from 'next/server';

const OM = 'https://marine-api.open-meteo.com/v1/marine';

function degToCompass(deg){
  const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  return dirs[Math.round((deg%360)/22.5)%16];
}

export async function GET(req){
  const { searchParams } = new URL(req.url);
  const lat = parseFloat(searchParams.get('lat')) || parseFloat(process.env.DEFAULT_LAT || '29.285');
  const lon = parseFloat(searchParams.get('lon')) || parseFloat(process.env.DEFAULT_LON || '-81.055');

  const url = `${OM}?latitude=${lat}&longitude=${lon}&hourly=wave_height,wind_speed,wind_direction,precipitation_probability&timezone=auto`;
  try{
    const r = await fetch(url);
    if(!r.ok) throw new Error('om fail');
    const js = await r.json();
    const i = 0;
    const swell = js.hourly?.wave_height?.[i] ?? 2.5;
    const wind = js.hourly?.wind_speed?.[i] ?? 10;
    const dir = js.hourly?.wind_direction?.[i] ?? 0;
    // Safety gates
    if(swell > 4 || wind > 15){
      return NextResponse.json([{
        name:"Nearest Beach",
        tideWindow:"—",
        swellFt:swell,
        swellPeriod:9,
        windMph:wind,
        windDir:degToCompass(dir),
        lightningMiles:99,
        status:"bad",
        why:"Conditions above your limits."
      }]);
    }
    return NextResponse.json([{
      name:"Nearest Beach",
      tideWindow:"3h before high + 1h after",
      swellFt:swell,
      swellPeriod:9,
      windMph:wind,
      windDir:degToCompass(dir),
      lightningMiles:99,
      status:"good",
      why:"Within limits based on live marine data."
    }]);
  }catch(e){
    // Hard fallback
    return NextResponse.json([{
      name:"Nearest Beach",
      tideWindow:"3h before high + 1h after",
      swellFt:2.6, swellPeriod:9, windMph:9, windDir:"NNE", lightningMiles:22, status:"good",
      why:"Fallback sample."
    }]);
  }
}
