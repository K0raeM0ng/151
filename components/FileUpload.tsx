import React from 'react';
import { readFileAsText } from '../utils/csvParser';

interface FileUploadProps {
  label: string;
  accept?: string;
  onFileSelect: (content: string, fileName: string) => void;
  status: 'idle' | 'loading' | 'done' | 'error';
  fileName?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ label, accept = '.csv', onFileSelect, status, fileName }) => {
  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const text = await readFileAsText(file);
        onFileSelect(text, file.name);
      } catch (error) {
        console.error(error);
      }
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'done': return 'bg-green-50 border-green-500 text-green-700';
      case 'error': return 'bg-red-50 border-red-500 text-red-700';
      case 'loading': return 'bg-yellow-50 border-yellow-500 text-yellow-700';
      default: return 'bg-white border-gray-300 text-gray-500 hover:border-blue-400 hover:bg-blue-50';
    }
  };

  const getIcon = () => {
     switch (status) {
      case 'done': return (
        <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
      );
      case 'error': return (
        <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
      );
      default: return (
        <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
      );
    }
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <div className="relative">
        <input
          type="file"
          accept={accept}
          onChange={handleChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className={`flex items-center justify-center w-full p-4 border-2 border-dashed rounded-lg transition-all duration-200 ${getStatusColor()}`}>
          {getIcon()}
          <span className="truncate font-medium">
            {status === 'done' ? fileName : (status === 'loading' ? '로딩 중...' : 'CSV 파일 업로드 클릭')}
          </span>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;