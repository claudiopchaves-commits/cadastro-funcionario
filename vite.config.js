import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { exec } from 'child_process'
import xlsx from 'xlsx'
import fs from 'fs'

const EXCEL_PATH = 'C:\\Users\\claudio.chaves\\Downloads\\lista de colaboradores areas escalas e lideres.xlsx';

const readBody = (req) => new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => resolve(JSON.parse(body)));
});

export default defineConfig({
    server: {
        host: '127.0.0.1',
        port: 5173
    },
    plugins: [
        react(),
        {
            name: 'excel-crud-plugin',
            configureServer(server) {
                server.middlewares.use(async (req, res, next) => {
                    // ROTA: ATUALIZAR (RE-PROCESSAR)
                    if (req.url === '/api/process-excel' && req.method === 'GET') {
                        exec('npm run process', (error, stdout) => {
                            res.end(JSON.stringify({ success: !error, message: stdout }));
                        });
                        return;
                    }

                    // ROTA: ADICIONAR FUNCIONÁRIO
                    if (req.url === '/api/add-employee' && req.method === 'POST') {
                        try {
                            const newEmp = await readBody(req);
                            const workbook = xlsx.readFile(EXCEL_PATH);
                            const sheetName = workbook.SheetNames[0];
                            const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName], {
                                raw: false,
                                dateNF: 'dd/mm/yyyy'
                            });

                            data.push({
                                "COLABORADOR": newEmp.nome,
                                "SITUACAO": "Trabalhando",
                                "ADMISSAO": newEmp.admissao,
                                "CARGO": newEmp.cargo,
                                "ESCALA": newEmp.escala,
                                "CENTRO_CUSTO_DESCRICAO": newEmp.area,
                                "LIDER": newEmp.lider,
                                "COORDENAÇÃO GERAL": newEmp.coordenacao,
                                "TIPO": "DIRETOS"
                            });

                            const newSheet = xlsx.utils.json_to_sheet(data);
                            workbook.Sheets[sheetName] = newSheet;
                            xlsx.writeFile(workbook, EXCEL_PATH);

                            exec('npm run process', () => {
                                res.end(JSON.stringify({ success: true }));
                            });
                        } catch (e) {
                            res.statusCode = 500;
                            res.end(JSON.stringify({ error: e.message }));
                        }
                        return;
                    }

                    // ROTA: REMOVER FUNCIONÁRIO
                    if (req.url === '/api/remove-employee' && req.method === 'POST') {
                        try {
                            const { nome } = await readBody(req);
                            const workbook = xlsx.readFile(EXCEL_PATH);
                            const sheetName = workbook.SheetNames[0];
                            let data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName], {
                                raw: false,
                                dateNF: 'dd/mm/yyyy'
                            });

                            data = data.filter(emp => emp["COLABORADOR"] !== nome);

                            const newSheet = xlsx.utils.json_to_sheet(data);
                            workbook.Sheets[sheetName] = newSheet;
                            xlsx.writeFile(workbook, EXCEL_PATH);

                            exec('npm run process', () => {
                                res.end(JSON.stringify({ success: true }));
                            });
                        } catch (e) {
                            res.statusCode = 500;
                            res.end(JSON.stringify({ error: e.message }));
                        }
                        return;
                    }

                    next();
                });
            }
        }
    ],
})
