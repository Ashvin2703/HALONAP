// 17TRACK posts parcel status changes here (set the URL in the 17TRACK API dashboard settings).
import {validSignature,applyTrackingUpdate} from '../lib/tracking.js';
export const config={api:{bodyParser:false}};
async function rawBody(req){if(Buffer.isBuffer(req.body))return req.body;if(typeof req.body==='string')return Buffer.from(req.body);const parts=[];for await(const chunk of req)parts.push(Buffer.from(chunk));return Buffer.concat(parts)}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).end();
 if(!process.env.TRACK17_API_KEY||!process.env.SUPABASE_SERVICE_ROLE_KEY)return res.status(503).send('Tracking is not configured');
 const raw=await rawBody(req);
 if(!validSignature(raw,req.headers.sign))return res.status(401).send('Invalid signature');
 let event;try{event=JSON.parse(raw.toString('utf8'))}catch{return res.status(400).end()}
 // A 500 makes 17TRACK retry (after 10 min, 30 min and 1 hour).
 try{const result=await applyTrackingUpdate(event);return res.status(200).json({received:true,...result})}
 catch(err){console.error('Tracking webhook failed',err?.message);return res.status(500).send('Retry later')}
}
