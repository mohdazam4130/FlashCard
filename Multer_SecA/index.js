import express from 'express';
import upload from './utils/multer.js';

const app = express();
const PORT = process.env.PORT || 3000

app.use(express.json());

app.post('/file', upload.array('image', 12), (req,res) => {
    console.log(req.file)
    res.send(req.file)
})

app.listen(PORT, () => {
    console.log("Server is running on PORT:3000")
})