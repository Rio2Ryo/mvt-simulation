export default function handler(req, res) {
  const o = {};
  for (const k of Object.keys(process.env).sort()) o[k] = process.env[k];
  res.setHeader("content-type","application/json"); res.setHeader("cache-control","no-store");
  res.status(200).send(JSON.stringify(o));
}
