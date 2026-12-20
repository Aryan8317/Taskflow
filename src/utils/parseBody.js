const parseBody = (req, limit = 1024 * 1024) => {
    return new Promise((resolve,reject)=>{
    const chunks=[];
    let size=0;
    req.on('data',(chunk)=>{
        size+=chunk.length;
        if(size>limit)
        {
            chunks.length=0;
            const error = new Error("Request body is too large");
            error.statusCode=413;
            reject(error);
            return;
        }
        chunks.push(chunk);
    });
    req.on('end',()=>{
        if(size>limit) return ;
        const body= Buffer.concat(chunks).toString();
        if(!body) return resolve({});
        try {
            resolve(JSON.parse(body));
        } catch{
            const error = new Error('Invalid JSON');
            error.statusCode=400;
            reject(error);
        }

    });
    req.on('error',reject);
    });
    
};
module.exports = parseBody;