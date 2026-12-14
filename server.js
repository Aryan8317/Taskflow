const http = require('node:http');
const sendJSON=require('./SendJSON');
const parsebody=require('./parsebody');
const validateTask=require('./validateTask');
const validateContentType=require('./validateContentType');
const handleError=require('./handleError');
const server = http.createServer(async (req,res)=>{ 
    try {
        const {method ,url}=req;
        const contentType = (req.headers['content-type'] || '')
        .split(';')[0]
        .trim()
        .toLowerCase();
    console.log(contentType);
    let parsedURL;
    try {
        parsedURL= new URL(url,'http://'+(req.headers.host || "localhost:3000"));
    } catch (error) {
        handleError(res,400,{ status: "error", message: "Invalid hostname" });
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
        validateContentType(req);

        const data= await parsebody(req);

        const errors = validateTask(data);
        if (errors.length) {
            return sendJSON(res, 400, { errors });
        }
        return sendJSON(res, 200, data);
            
    }else if(parsedURL.pathname ==='/tasks' && method === 'PUT')
    {
        
        validateContentType(req);
        const data= await parsebody(req);
        const errors = validateTask(data);
        if (errors.length) {
            return sendJSON(res, 400, { errors });
        }
        return sendJSON(res, 200, data);
        
    }else if(parsedURL.pathname ==='/tasks' && method ==='DELETE')
    {
        sendJSON(res, 200, { status: "success", message: "Your task is deleted" });

    }else if(parsedURL.pathname==='/health' && method === 'GET')
    {
        sendJSON(res, 200, { status: "success", message: "TaskFlow server is running" });

    }else{
        sendJSON(res, 404, { status: "error", message: "Route not found" });
    }
    } catch (error) {
        handleError(res,error);
    }
});
server.listen(3000,()=>{console.log("Server is running on port 3000");});

