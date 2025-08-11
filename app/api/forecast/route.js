import { NextResponse } from 'next/server';
const OM = 'https://marine-api.open-meteo.com/v1/marine';
function degToCompass(deg){
  const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  return dirs[Math.round((deg%360)/22.5)%16];
}
export async function GET(req){
  const { searchParams } = new URL(req.url);
  const dt = searchParams.get('dt') || new Date().toISOString();
  const lat = parseFloat(process.env.DEFAULT_LAT || '29.285');
  const lon = parseFloat(process.env.DEFAULT_LON || '-81.055');
  const url = `${OM}?latitude=${lat}&longitude=${lon}&hourly=wave_height,wind_speed,wind_direction,precipitation_probability&timezone=auto`;
  try{
    const r = await fetch(url);
    if(!r.ok) throw new Error('om fail');
    const js = await r.json();
    const i = 0;
    const swell = Math.max(1.8, (js.hourly?.wave_height?.[i] ?? 2.6) - 0.4);
    const wind = Math.max(6, (js.hourly?.wind_speed?.[i] ?? 10) - 2);
    const dir = js.hourly?.wind_direction?.[i] ?? 0;
    const bad = swell > 4 || wind > 15;
    return NextResponse.json([{
      name:"Nearest Beach",
      tideWindow:"3h before high + 1h after",
      swellFt:swell, swellPeriod:10, windMph:wind, windDir:degToCompass(dir),
      lightningMiles:99,
      status: bad ? "bad":"good",
      why: `Forecast for ${new Date(dt).toLocaleString()}.`
    }]);
  }catch(e){
    return NextResponse.json([{
      name:"Nearest Beach",
      tideWindow:"3h before high + 1h after",
      swellFt:2.2, swellPeriod:10, windMph:8, windDir:"NNE", lightningMiles:30, status:"good",
      why:`Forecast for ${new Date(dt).toLocaleString()}. Fallback sample.`
    }]);
  }
}
