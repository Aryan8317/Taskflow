const http = require('node:http');
const sendJSON=require('sendJSON');
const parsebody=require('parsebody');
const server = http.createServer(async (req,res)=>{ 
    const {method ,url}=req;

    let parsedURL;
    try {
        parsedURL= new URL(url,'http://'+(req.headers.host || "localhost:3000"));
        
    } catch (error) {
            console.error(error.message);
            sendJSON(res,400,{ status: "error", message: "Invalid hostname" })
            return ;        
    }
    req.on('error',err=>{console.error(err); });
    
    if(parsedURL.pathname ==='/' && method === 'GET')
    {
        sendJSON(res,200,{ status: "success", message: "Welcome to TaskFlow" })
    } else if(parsedURL.pathname ==='/tasks' && method === 'GET')
    {
        sendJSON(res,200,{ status: "success", message: "Fetched all tasks" })
    }else if (parsedURL.pathname ==='/tasks' && method ==='POST')
    {
        const MAX_BYTES = 1 * 1024 * 1024; // 1 MB
        const chunks=[];
        let totalBytes = 0;
        let tooLarge = false;
        req.on('data',(chunk)=>{
            if (tooLarge) return;
            totalBytes += chunk.length;
            if (totalBytes > MAX_BYTES) {
                tooLarge = true;
                res.statusCode = 413;
                res.setHeader('Connection', 'close');
                res.end(JSON.stringify({ status: "error", message: "Payload too large" }), () => {
                req.destroy();
                });
                return;
            }
            chunks.push(chunk);
        });
        req.on('end',async ()=>{
        if (tooLarge) return;
        const body = Buffer.concat(chunks).toString();
        try {
            const task = await parseBody(req);
        } catch (error) {
            console.error(error.message);}
        });

    }else if(parsedURL.pathname ==='/tasks' && method === 'PUT')
    {
         try {
            const updatedtask = await parseBody(req);
        } catch (error) {
            console.error(error.message);}
        sendJSON(res, 200, { status: "success", message: "Your task is updated" });

    }else if(parsedURL.pathname ==='/tasks' && method ==='DELETE')
    {
        sendJSON(res, 200, { status: "success", message: "Your task is deleted" });

    }else if(parsedURL.pathname==='/health' && method === 'GET')
    {
        sendJSON(res, 200, { status: "success", message: "TaskFlow server is running" });

    }else{
        sendJSON(res, 404, { status: "error", message: "Route not found" });
    }
    
});
server.listen(3000,()=>{console.log("Server is running on port 3000");});

