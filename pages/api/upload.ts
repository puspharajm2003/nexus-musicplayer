import type { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';

export const config = {
    api: {
        bodyParser: false,
    },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const uploadDir = path.join(process.cwd(), 'public', 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        const form = formidable({
            uploadDir,
            keepExtensions: true,
            maxFileSize: 20 * 1024 * 1024, // 20MB limit
            filename: (_name: string, _ext: string, part: any, _form: any) => {
                return `${Date.now()}-${part.originalFilename}`;
            }
        });

        const [fields, files] = await form.parse(req);

        const file = files.file?.[0];
        if (!file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const relativePath = `/uploads/${encodeURIComponent(path.basename(file.filepath))}`;

        return res.status(200).json({
            success: true,
            path: relativePath,
            filename: file.originalFilename
        });

    } catch (e: any) {
        console.error("Upload error:", e);
        return res.status(500).json({ error: e.message });
    }
}
