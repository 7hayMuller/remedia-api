import express from 'express';
import multer from 'multer';
import Tesseract from 'tesseract.js';
import fs from 'fs';
import sharp from 'sharp'; 

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

// Função auxiliar para encontrar medicamentos conhecidos
function extractMedicines(text: string) {
  const known = ['Paracetamol', 'Amoxicilina', 'Dipirona', 'Ibuprofeno'];
  return known.filter((m) => text.toLowerCase().includes(m.toLowerCase()));
}

// POST /prescriptions/scan


router.post('/scan', upload.single('file'), async (req, res) => {
  try {
    const { path } = req.file!;

    // 🧠 1. Pré-processa a imagem (melhora contraste e converte pra PB)
    const processedPath = `uploads/processed_${Date.now()}.jpg`;
   await sharp(path)
  .resize(2000, 2000, { fit: 'inside' })
  .grayscale()
  .normalize()
  .threshold(170) // força binarização (letras pretas / fundo branco)
  .toFile(processedPath);

    // 🧠 2. Executa o OCR
   const result = await Tesseract.recognize(processedPath, 'por+eng', {
  langPath: 'https://tessdata.projectnaptha.com/4.0.0_best/', // 👈 modelo completo
  logger: info => console.log(info),
});

    const text = result.data.text;
    console.log('🧾 Texto reconhecido:', text);

    // Limpa os arquivos temporários
    fs.unlinkSync(path);
    fs.unlinkSync(processedPath);

    // 🧠 3. Extrai possíveis medicamentos conhecidos
    const known = ['Paracetamol', 'Amoxicilina', 'Dipirona', 'Ibuprofeno', 'Omeprazol','Losartana','Simeticona','Ranitidina'];
    const found = known.filter((m) =>
      text.toLowerCase().includes(m.toLowerCase())
    );

    res.json({ text, medicines: found });
  } catch (error) {
    console.error('Erro ao processar receita:', error);
    res.status(500).json({ error: 'Falha ao processar receita.' });
  }
});


export default router;
