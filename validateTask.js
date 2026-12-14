const priorities = ['low', 'medium', 'high'];
const maxTitleLen = 120;
const validateTask=(data)=>{
    if( typeof data !== 'object' || data===null || Array.isArray(data))
    {
        return ['Body must be a JSON object'];
    }
    const errs=[];
    const title= typeof data.title==='string' ? data.title.trim():'';
    if(!title)
    {
       errs.push('title must be a non-empty string');
    }else if (title.length > maxTitleLen )
    {
        errs.push(`title must not exceed ${maxTitleLen} characters`);
    }
    if( typeof data.priority!=='string' || !priorities.includes(data.priority))
    {
       errs.push('priority must be one of: high, medium, low');
    }
    if (typeof data.completed !== 'boolean') {
        errs.push('completed must be a boolean');
    }
    return errs;
}
module.exports=validateTask;