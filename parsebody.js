const parsebody=(req)=>{
    return new Promise((resolve,reject)=>{
    const chunks=[];
    req.on('data',(chunk)=>{
        chunks.push(chunk);
    });
    req.on('end',()=>{
        try {
            const body = Buffer.concat(chunks).toString();
            resolve(JSON.parse(body));
            
        } catch (error) {
            reject(err);
        }

    });
    req.on('err',reject);
    })
    
};
module.exports=parsebody;