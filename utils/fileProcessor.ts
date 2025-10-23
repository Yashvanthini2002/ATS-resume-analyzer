import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

// Set up the PDF.js worker to run in the background.
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@4.5.136/build/pdf.worker.mjs`;

const readTextFile = (file: File, onProgress: (progress: number) => void): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onprogress = (event) => {
            if (event.lengthComputable) {
                const percentLoaded = Math.round((event.loaded / event.total) * 100);
                onProgress(percentLoaded);
            }
        };
        reader.onload = (event) => {
            onProgress(100);
            resolve(event.target?.result as string);
        };
        reader.onerror = (error) => {
            reject(new Error(`Error reading file: ${error}`));
        };
        reader.readAsText(file);
    });
};

const readPdfFile = async (file: File, onProgress: (progress: number) => void): Promise<string> => {
    onProgress(0);
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
    onProgress(5); // Progress after document is loaded

    const totalPages = pdf.numPages;
    let textContent = '';

    for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        const text = await page.getTextContent();
        textContent += text.items.map(item => ('str' in item ? item.str : '')).join(' ') + '\n';
        
        // Calculate progress based on pages processed (from 5% to 100%)
        const progress = 5 + Math.round((i / totalPages) * 95);
        onProgress(progress);
    }
    return textContent;
};

const readDocxFile = async (file: File, onProgress: (progress: number) => void): Promise<string> => {
    onProgress(0);
    const arrayBuffer = await file.arrayBuffer();
    // Mammoth doesn't support progress events, so we simulate it
    const result = await mammoth.extractRawText({ arrayBuffer });
    onProgress(100);
    return result.value;
};

export const processFile = async (file: File, onProgress: (progress: number) => void): Promise<string> => {
    const extension = file.name.split('.').pop()?.toLowerCase();

    switch (extension) {
        case 'txt':
            return readTextFile(file, onProgress);
        case 'pdf':
            return readPdfFile(file, onProgress);
        case 'docx':
            return readDocxFile(file, onProgress);
        case 'doc':
            throw new Error(".doc files are not supported. Please use .docx, .pdf, or .txt format.");
        default:
            throw new Error(`Unsupported file type: .${extension}. Please upload a .txt, .pdf, or .docx file.`);
    }
};