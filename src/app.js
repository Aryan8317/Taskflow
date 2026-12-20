const express=require('express');
const taskRoutes=require('./routes/routes');
const handleError = require('./utils/handleError');
const app = express();
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'success', message: 'TaskFlow server is running' });
});
app.use('/tasks',taskRoutes);
app.use((req,res)=>{res.status(404).json({status:'error',message:'Route not found'})});
app.use((err, req, res, next) => {
    console.log(err);
    if (err instanceof SyntaxError && err.status === 400) {
        err.statusCode = 400;
        err.message = 'Invalid JSON';
    }
    handleError(res, err);
});

app.listen(3000,()=>{
    console.log("running")
})

