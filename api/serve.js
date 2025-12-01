import { timeStamp } from 'console';
import 'dotenv/config';
import express from 'express';
import mongoose, { mongo } from 'mongoose';
import cors from 'cors';

const app = express();
app.use(express.json()); //api aceita json

app.use(cors({
    origin: 'http://localhost:4200', //URL do Angular
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials:false
}));

//conectar no mongodb atlas
mongoose.connect(process.env.MONGODB_URI, { dbName: 'Financeiro'})
    .then(()=> console.log('Conectando ao MongoDB'))
    .catch(err => console.error('Erro na conexão:', err.message));

// modelo aluno
const movimentacoesSchema = new mongoose.Schema({
    tipo: {type: String, required: true, trim: true, enum: ['entrada','saida']},
    categoria: {type: String, required: true, trim: true },
    descricao: {type: String, required: true, trim: true },
    valor: {type: Number, required: true, min:0.01},
    date: {type: Date, required: true}
}, {timestamps:true });
const Movimentacoes = mongoose.model('Movimentacoes', movimentacoesSchema, 'Movimentacoes');

// Rota inicial
app.get('/', (req, res) => res.json({msg: 'API rodando'}));

//Criar aluno
app.post('/movimentacoes', async (req, res) => {
    console.log("REQ BODY:", req.body);
    const movim = await Movimentacoes.create(req.body);
    res.status(201).json(movim);
});

//Listar alunos
app.get('/movimentacoes', async (req, res) => {
    const movimentacoes = await Movimentacoes.find();
    res.json(movimentacoes);
})



//crud

app.put('/movimentacoes/:id', async (req, res) => {
    try{
        if(!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: 'ID inválido' });
        }

        const movim = await Movimentacoes.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true, overwrite: true}
        );
        if(!movim) return res.status(404).json({error: 'Movimentação não encontrada'});
        res.json(movim);
    } catch(err){
        res.status(400).json({error: err.message});
    }
});

//delete
app.delete('/movimentacoes/:id', async(req,res)=> {
    try{
        if(!mongoose.isValidObjectId(req.params.id)){
            return res.status(400).json({erron: 'ID inválido'});
        }
        const movim = await Movimentacoes.findByIdAndDelete(req.params.id);
        if(!movim) return res.status(404).json({error: 'Movimentação não encontrada'});
        res.json({ok:true});
    } catch (err){
        res.status(500).json({error: err.message});
    }
});

app.get('/movimentacoes/:id', async(req,res) => {
    try{
        if(!mongoose.isValidObjectId(req.params.id)){
            return res.status(400).json({error: 'ID inválido'});
        }
        const movim = await Movimentacoes.findById(req.params.id);
        if(!movim) return res.status(404).json({error:'Movimentação não encontrada'});
        res.json(movim);
    }catch (err){
        res.status(500).json({error:err.message});
    }

//Inicia servidor
app.listen(process.env.PORT, () =>
    console.log(`Servidor rodando em http://localhost:${process.env.PORT}`)
);

});