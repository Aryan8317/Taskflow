function getdata()
{
    return new Promise((resolve,reject)=>{
        setTimeout(() => {
            resolve("Data Received");
        }, 2000);

    });
}
getdata().then((data)=>
{
    console.log(data);
});