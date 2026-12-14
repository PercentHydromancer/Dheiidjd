'use strict';
const express=require('express'),path=require('path');
const app=express();
app.disable('x-powered-by');
app.use((req,res,next)=>{res.set({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"});next()});
app.get('/',(req,res)=>res.sendFile(path.join(__dirname,'index.html')));
app.get('/health',(req,res)=>res.json({ok:true,app:'Sites'}));
app.use((req,res)=>res.status(404).send('Страница не найдена'));
app.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('Sites CRM ready'));
