import React, { useState } from 'react';
import type { AnalysisResult } from '../types';
import SparklesIcon from './icons/SparklesIcon';
import DownloadIcon from './icons/DownloadIcon';
import CopyIcon from './icons/CopyIcon';
import CheckIcon from './icons/CheckIcon';

interface ResultCardProps {
  result: AnalysisResult;
}

const ScoreCircle: React.FC<{ score: number }> = ({ score }) => {
  const scoreColor =
    score >= 80
      ? 'text-emerald-500'
      : score >= 60
      ? 'text-yellow-500'
      : 'text-red-500';
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative w-40 h-40">
      <svg className="w-full h-full" viewBox="0 0 100 100">
        <circle
          className="text-slate-200 dark:text-slate-700"
          strokeWidth="10"
          stroke="currentColor"
          fill="transparent"
          r="45"
          cx="50"
          cy="50"
        />
        <circle
          className={scoreColor}
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r="45"
          cx="50"
          cy="50"
          transform="rotate(-90 50 50)"
        />
      </svg>
      <div
        className={`absolute inset-0 flex items-center justify-center text-4xl font-bold ${scoreColor}`}
      >
        {score}
        <span className="text-xl">%</span>
      </div>
    </div>
  );
};

// Base colors for deterministic styling
const keywordColorBases = ['indigo', 'emerald', 'yellow', 'sky', 'rose', 'fuchsia', 'teal', 'slate'];

/**
 * Generates Tailwind CSS classes for a keyword based on a base color and a confidence score.
 * Higher confidence results in a more intense background color.
 */
const getConfidenceClasses = (baseColor: string, confidence: number): string => {
  // High Confidence: more saturated background
  if (confidence >= 85) {
    return `bg-${baseColor}-200 text-${baseColor}-800 dark:bg-${baseColor}-800/60 dark:text-${baseColor}-100 font-semibold`;
  }
  // Medium Confidence: standard background
  if (confidence >= 65) {
    return `bg-${baseColor}-100 text-${baseColor}-700 dark:bg-${baseColor}-800/40 dark:text-${baseColor}-200 font-medium`;
  }
  // Lower Confidence: subtle background
  return `bg-${baseColor}-50 text-${baseColor}-600 dark:bg-${baseColor}-800/20 dark:text-${baseColor}-300 font-normal`;
};


/**
 * Generates a consistent "random" index based on a string input.
 * This ensures that the same keyword always gets the same style base.
 */
const getDeterministicRandomIndex = (str: string, max: number): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash) % max;
};

const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
  const [isCopied, setIsCopied] = useState(false);

  const generateReportContent = () => {
    const { matchScore, summary, pros, cons, keywords } = result;
    
    let reportContent = `ATS Resume Analysis Report\n`;
    reportContent += `============================\n\n`;
    
    reportContent += `Match Score: ${matchScore}%\n\n`;
    
    reportContent += `Summary\n`;
    reportContent += `-------\n`;
    reportContent += `${summary}\n\n`;
    
    reportContent += `Strengths (Pros)\n`;
    reportContent += `----------------\n`;
    pros.forEach(pro => {
      reportContent += `- ${pro}\n`;
    });
    reportContent += `\n`;
    
    reportContent += `Areas for Improvement (Cons)\n`;
    reportContent += `----------------------------\n`;
    cons.forEach(con => {
      reportContent += `- ${con}\n`;
    });
    reportContent += `\n`;
    
    reportContent += `Suggested Keywords\n`;
    reportContent += `------------------\n`;
    keywords.forEach(kw => {
      reportContent += `- ${kw.keyword} (Confidence: ${kw.confidence}%)\n`;
      reportContent += `  Reason: ${kw.reason}\n\n`;
    });
    return reportContent;
  };
  
  const handleExport = () => {
    const reportContent = generateReportContent();
    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'ATS_Analysis_Report.txt');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    const reportContent = generateReportContent();
    navigator.clipboard.writeText(reportContent).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 md:p-8 mt-8 border border-slate-200 dark:border-slate-700">
      <div className="flex items-center justify-between mb-6 gap-2">
        <div className="flex items-center flex-shrink min-w-0">
            <SparklesIcon className="w-8 h-8 text-indigo-500" />
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100 ml-3 truncate">
              Analysis Result
            </h2>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={handleCopy}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
              isCopied
                ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600'
            }`}
            title={isCopied ? "Copied to clipboard!" : "Copy analysis to clipboard"}
            disabled={isCopied}
          >
            {isCopied ? <CheckIcon className="w-4 h-4" /> : <CopyIcon className="w-4 h-4" />}
            {isCopied ? 'Copied!' : 'Copy'}
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
            title="Export results to a .txt file"
          >
            <DownloadIcon className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
        <div className="flex flex-col items-center">
          <ScoreCircle score={result.matchScore} />
          <p className="mt-4 text-center text-slate-600 dark:text-slate-300 font-semibold text-lg">
            Match Score
          </p>
        </div>
        <div className="flex-1 w-full">
          <p className="text-slate-600 dark:text-slate-300 italic mb-6 border-l-4 border-indigo-500 pl-4 py-2">
            {result.summary}
          </p>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-emerald-600 dark:text-emerald-400 mb-2">Strengths</h3>
              <ul className="space-y-2 list-disc list-inside text-slate-600 dark:text-slate-300">
                {result.pros.map((pro, index) => <li key={index}>{pro}</li>)}
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-red-600 dark:text-red-400 mb-2">Areas for Improvement</h3>
              <ul className="space-y-2 list-disc list-inside text-slate-600 dark:text-slate-300">
                {result.cons.map((con, index) => <li key={index}>{con}</li>)}
              </ul>
            </div>
          </div>
          
          <div className="mt-8">
            <h3 className="text-lg text-center font-semibold text-indigo-600 dark:text-indigo-400 mb-4">Suggested Keywords</h3>
            <div className="flex flex-wrap gap-3 justify-center items-center p-4 bg-slate-50 dark:bg-slate-900/30 rounded-lg min-h-[8rem]">
              {result.keywords.map((keywordObj, index) => {
                const colorIndex = getDeterministicRandomIndex(keywordObj.keyword, keywordColorBases.length);
                const baseColor = keywordColorBases[colorIndex];
                const confidenceClasses = getConfidenceClasses(baseColor, keywordObj.confidence);

                return (
                  <div key={`${keywordObj.keyword}-${index}`} className="relative group">
                     <span
                        className={`
                          px-3 py-1.5
                          text-md
                          rounded-lg
                          shadow-sm
                          transition-all
                          duration-300
                          ease-in-out
                          transform
                          hover:scale-105
                          hover:shadow-md
                          cursor-default
                          ${confidenceClasses}
                        `}
                      >
                          {keywordObj.keyword}
                      </span>
                      <div
                        className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-800 dark:bg-slate-950 text-white text-sm rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity duration-300 z-20 pointer-events-none border border-slate-700"
                        role="tooltip"
                      >
                        <p className="font-bold text-indigo-300 mb-1 border-b border-slate-700 pb-1">Why it's important:</p>
                        <p className="text-slate-200 text-xs mb-2">{keywordObj.reason}</p>
                        <p className="text-xs font-bold text-white bg-slate-700/50 inline-block px-2 py-0.5 rounded">Confidence: {keywordObj.confidence}%</p>
                        {/* Tooltip Arrow */}
                        <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-slate-800 dark:border-t-slate-950"></div>
                      </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;