import React, { useState } from 'react';
import { analyzeResume } from './services/geminiService';
import type { AnalysisResult } from './types';
import ResultCard from './components/ResultCard';
import Loader from './components/Loader';
import DocumentIcon from './components/icons/DocumentIcon';
import BriefcaseIcon from './components/icons/BriefcaseIcon';
import UploadIcon from './components/icons/UploadIcon';
import AppIcon from './components/icons/AppIcon';
import ErrorIcon from './components/icons/ErrorIcon';
import { processFile } from './utils/fileProcessor';

const App: React.FC = () => {
  const [resumeText, setResumeText] = useState<string>('');
  const [jobDescriptionText, setJobDescriptionText] = useState<string>('');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [resumeFileName, setResumeFileName] = useState<string | null>(null);
  const [jobFileName, setJobFileName] = useState<string | null>(null);
  const [fileProcessingState, setFileProcessingState] = useState<{
    target: 'resume' | 'job' | null;
    progress: number;
  }>({ target: null, progress: 0 });
  const [fileProcessingError, setFileProcessingError] = useState<{
    target: 'resume' | 'job';
    file: File;
    message: string;
  } | null>(null);

  const MAX_CHARS = 15000;
  const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'txt'];
  const INDUSTRIES = [
    "Architecture & Planning",
    "Biotechnology & Pharmaceuticals",
    "Civil Engineering",
    "Consulting",
    "Construction",
    "Customer Service",
    "Data Science & Analytics",
    "Education",
    "Electrical Engineering",
    "Finance & Accounting",
    "Government & Public Administration",
    "Graphic Design & Creative Arts",
    "Healthcare & Medical",
    "Hospitality & Tourism",
    "Human Resources",
    "Information Technology & SysAdmin",
    "Legal Services",
    "Marketing & Sales",
    "Mechanical Engineering",
    "Media & Communications",
    "Non-Profit & Social Services",
    "Operations & Logistics",
    "Product Management",
    "Project Management",
    "Real Estate",
    "Retail Management",
    "Software Engineering",
    "UX/UI Design",
  ].sort();

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
    fileType: 'resume' | 'job'
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setFileProcessingError(null);

    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    if (!fileExtension || !ALLOWED_EXTENSIONS.includes(fileExtension)) {
      setError(`Invalid file type. Please upload a .pdf, .docx, or .txt file.`);
      event.target.value = '';
      return;
    }

    setFileProcessingState({ target: fileType, progress: 0 });
    if (fileType === 'resume') setResumeFileName(null);
    else setJobFileName(null);

    try {
      const onProgress = (progress: number) => {
        setFileProcessingState({ target: fileType, progress });
      };
      const text = await processFile(file, onProgress);
      if (fileType === 'resume') {
        setResumeText(text);
        setResumeFileName(file.name);
      } else {
        setJobDescriptionText(text);
        setJobFileName(file.name);
      }
    } catch (err) {
      if (err instanceof Error) {
        setFileProcessingError({ target: fileType, file, message: err.message });
      } else {
        setFileProcessingError({ target: fileType, file, message: 'An unexpected error occurred.' });
      }
    } finally {
      setFileProcessingState({ target: null, progress: 0 });
      event.target.value = '';
    }
  };

  const handleRetry = async () => {
    if (!fileProcessingError) return;

    const { target, file } = fileProcessingError;
    
    setError(null);
    setFileProcessingError(null);
    setFileProcessingState({ target, progress: 0 });

    try {
        const onProgress = (progress: number) => {
            setFileProcessingState({ target, progress });
        };
        const text = await processFile(file, onProgress);
        if (target === 'resume') {
            setResumeText(text);
            setResumeFileName(file.name);
        } else {
            setJobDescriptionText(text);
            setJobFileName(file.name);
        }
    } catch (err) {
         if (err instanceof Error) {
            setFileProcessingError({ target, file, message: err.message });
        } else {
            setFileProcessingError({ target, file, message: 'An unknown error occurred during retry.' });
        }
    } finally {
        setFileProcessingState({ target: null, progress: 0 });
    }
  };

  const handleAnalyzeClick = async () => {
    if (!resumeText.trim() || !jobDescriptionText.trim()) {
      setError('Please provide both a resume and a job description.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setAnalysisResult(null);

    try {
      const result = await analyzeResume(resumeText, jobDescriptionText, selectedIndustry);
      setAnalysisResult(result);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  const isFileProcessing = fileProcessingState.target !== null;

  return (
    <div className="min-h-screen text-slate-800 dark:text-slate-200">
      <main className="container mx-auto p-4 md:p-8">
        <header className="text-center mb-10">
          <div className="flex justify-center items-center gap-3 mb-2">
            <AppIcon className="w-12 h-12 text-indigo-600 dark:text-indigo-500" />
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white">
              ATS Resume Analyzer
            </h1>
          </div>
          <p className="mt-3 text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Get an AI-powered analysis of your resume against a job description to improve your chances.
          </p>
        </header>

        <div className="mb-8 max-w-md mx-auto">
          <label htmlFor="industry-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 text-center">
            Select Job Industry (Optional)
          </label>
          <select
            id="industry-select"
            value={selectedIndustry}
            onChange={(e) => setSelectedIndustry(e.target.value)}
            className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
          >
            <option value="">General Analysis</option>
            {INDUSTRIES.map(industry => (
              <option key={industry} value={industry}>{industry}</option>
            ))}
          </select>
        </div>


        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-slate-700 flex flex-col">
             <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
                    <DocumentIcon className="w-7 h-7 mr-2 text-indigo-500"/>
                    Resume Content
                </h2>
                <label htmlFor="resume-upload" className="cursor-pointer px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors flex items-center gap-2">
                    <UploadIcon className="w-4 h-4" />
                    Upload File
                </label>
                <input
                    id="resume-upload"
                    type="file"
                    className="hidden"
                    accept=".pdf,.docx,.txt"
                    onChange={(e) => handleFileChange(e, 'resume')}
                    disabled={isFileProcessing}
                />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">
                Upload a .pdf, .docx, or .txt file, or paste content below.
            </p>
            {resumeFileName && !fileProcessingError && (
              <div className="text-xs text-emerald-600 dark:text-emerald-400 mb-2 truncate">
                Loaded: <strong>{resumeFileName}</strong>
              </div>
            )}
             {fileProcessingState.target === 'resume' && (
              <div className="my-2">
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                  <div
                    className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300 ease-linear"
                    style={{ width: `${fileProcessingState.progress}%` }}
                  ></div>
                </div>
                <p className="text-xs text-center text-slate-500 mt-1">{`Processing... ${fileProcessingState.progress}%`}</p>
              </div>
            )}
            {fileProcessingError && fileProcessingError.target === 'resume' && (
              <div className="my-2 p-3 bg-red-100 dark:bg-red-900/40 border border-red-300 dark:border-red-600 rounded-lg flex items-start justify-between gap-4">
                <div className="flex items-start gap-2 min-w-0">
                    <ErrorIcon className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-800 dark:text-red-200 break-words">
                        {fileProcessingError.message}
                    </p>
                </div>
                <button
                  onClick={handleRetry}
                  className="px-4 py-2 bg-red-600 text-white text-sm font-bold rounded-md hover:bg-red-700 transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-red-100 dark:focus:ring-offset-slate-800 focus:ring-red-500"
                >
                  Retry
                </button>
              </div>
            )}
            <div className="relative flex-grow">
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your full resume text here..."
                maxLength={MAX_CHARS}
                className="w-full h-full min-h-[19rem] p-3 pb-6 bg-slate-100 dark:bg-slate-900 rounded-lg border-2 border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors duration-200 resize-none"
              />
              <div className="absolute bottom-3 right-3 text-xs text-slate-400 dark:text-slate-500">
                {resumeText.length} / {MAX_CHARS}
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-slate-700 flex flex-col">
             <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
                    <BriefcaseIcon className="w-7 h-7 mr-2 text-indigo-500" />
                    Job Description
                </h2>
                <label htmlFor="job-upload" className="cursor-pointer px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors flex items-center gap-2">
                    <UploadIcon className="w-4 h-4" />
                    Upload File
                </label>
                <input
                    id="job-upload"
                    type="file"
                    className="hidden"
                    accept=".pdf,.docx,.txt"
                    onChange={(e) => handleFileChange(e, 'job')}
                    disabled={isFileProcessing}
                />
            </div>
             <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Upload a file or paste the job description below.</p>
             {jobFileName && !fileProcessingError && (
              <div className="text-xs text-emerald-600 dark:text-emerald-400 mb-2 truncate">
                Loaded: <strong>{jobFileName}</strong>
              </div>
            )}
             {fileProcessingState.target === 'job' && (
              <div className="my-2">
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                  <div
                    className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300 ease-linear"
                    style={{ width: `${fileProcessingState.progress}%` }}
                  ></div>
                </div>
                 <p className="text-xs text-center text-slate-500 mt-1">{`Processing... ${fileProcessingState.progress}%`}</p>
              </div>
            )}
            {fileProcessingError && fileProcessingError.target === 'job' && (
              <div className="my-2 p-3 bg-red-100 dark:bg-red-900/40 border border-red-300 dark:border-red-600 rounded-lg flex items-start justify-between gap-4">
                 <div className="flex items-start gap-2 min-w-0">
                    <ErrorIcon className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-800 dark:text-red-200 break-words">
                        {fileProcessingError.message}
                    </p>
                </div>
                <button
                  onClick={handleRetry}
                  className="px-4 py-2 bg-red-600 text-white text-sm font-bold rounded-md hover:bg-red-700 transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-red-100 dark:focus:ring-offset-slate-800 focus:ring-red-500"
                >
                  Retry
                </button>
              </div>
            )}
            <div className="relative flex-grow">
              <textarea
                value={jobDescriptionText}
                onChange={(e) => setJobDescriptionText(e.target.value)}
                placeholder="Paste the job description here..."
                maxLength={MAX_CHARS}
                className="w-full h-full min-h-[19rem] p-3 pb-6 bg-slate-100 dark:bg-slate-900 rounded-lg border-2 border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors duration-200 resize-none"
              />
              <div className="absolute bottom-3 right-3 text-xs text-slate-400 dark:text-slate-500">
                  {jobDescriptionText.length} / {MAX_CHARS}
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mt-8">
          <button
            onClick={handleAnalyzeClick}
            disabled={isLoading || isFileProcessing || fileProcessingError !== null}
            className="px-8 py-4 bg-indigo-600 text-white font-bold text-lg rounded-xl hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-300 dark:focus:ring-indigo-800 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-all duration-300 ease-in-out transform hover:scale-105 shadow-lg min-w-[240px]"
          >
            {isLoading && <Loader />}
            {isFileProcessing && 'Processing File...'}
            {!isLoading && !isFileProcessing && 'Analyze Compatibility'}
          </button>
        </div>
        
        {error && (
            <div className="mt-6 p-4 bg-red-100 dark:bg-red-900/50 border border-red-400 text-red-700 dark:text-red-300 rounded-lg flex items-center justify-center gap-3">
                <ErrorIcon className="w-6 h-6 flex-shrink-0" />
                <span className="font-medium text-center">{error}</span>
            </div>
        )}

        {analysisResult && (
            <ResultCard result={analysisResult} />
        )}
      </main>
    </div>
  );
};

export default App;