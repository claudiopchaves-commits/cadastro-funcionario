import xlsx from 'xlsx';
import fs from 'fs';
import path from 'path';

const excelPath = 'C:\\Users\\claudio.chaves\\Downloads\\lista de colaboradores areas escalas e lideres.xlsx';
const photosPath = 'C:\\Users\\claudio.chaves\\Documents\\Fotosfuncionarios';
const outputPath = './src/data.json';
const publicPhotosPath = './public/fotos';

// Ensure public/fotos exists
if (!fs.existsSync(publicPhotosPath)) {
    fs.mkdirSync(publicPhotosPath, { recursive: true });
}

try {
    const workbook = xlsx.readFile(excelPath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet, {
        raw: false,
        dateNF: 'dd/mm/yyyy'
    });

    // Get all photo files
    let photoFiles = [];
    if (fs.existsSync(photosPath)) {
        photoFiles = fs.readdirSync(photosPath);
    }

    const processedData = data.map(row => {
        const name = row['COLABORADOR'] || '';
        const admission = row['ADMISSAO'];
        const normalizedName = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

        // Try to find matching photo
        let photo = null;
        if (name) {
            const matchingFile = photoFiles.find(f => {
                const normalizedFile = f.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                return normalizedFile.includes(normalizedName) || normalizedName.includes(normalizedFile.split('.')[0]);
            });

            if (matchingFile) {
                const ext = path.extname(matchingFile);
                const newFileName = `${normalizedName.replace(/\s+/g, '_')}${ext}`;
                fs.copyFileSync(path.join(photosPath, matchingFile), path.join(publicPhotosPath, newFileName));
                photo = `/fotos/${newFileName}`;
            }
        }

        return {
            id: normalizedName.replace(/\s+/g, '_') || Math.random().toString(36).substr(2, 9),
            nome: name,
            situacao: row['SITUACAO'],
            admissao: admission,
            cargo: row['CARGO'],
            escala: row['ESCALA'],
            area: row['CENTRO_CUSTO_DESCRICAO'],
            lider: row['LIDER'],
            coordenacao: row['COORDENAÇÃO GERAL'],
            foto: photo
        };
    });

    fs.writeFileSync(outputPath, JSON.stringify(processedData, null, 2));
    console.log(`Sucesso! ${processedData.length} funcionários processados.`);
    console.log(`Dados salvos em ${outputPath}`);
} catch (error) {
    console.error('Erro ao processar dados:', error.message);
    process.exit(1);
}
