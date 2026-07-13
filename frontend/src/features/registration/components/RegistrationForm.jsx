import React, { createContext, useState, useRef } from 'react';

// 1. Create the Form Context
const RegistrationContext = createContext();

// 2. The Main Wrapper (Handles the split layout)
export function RegistrationForm({ onSubmit, children }) {
  return (
    <RegistrationContext.Provider value={{}}>
      <form 
        onSubmit={onSubmit} 
        className="flex w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden mx-auto"
      >
        {children}
      </form>
    </RegistrationContext.Provider>
  );
}

// 3. Layout Columns to keep the assembly clean
RegistrationForm.LeftColumn = function LeftColumn({ children }) {
  return <div className="w-1/2 p-8 bg-white flex flex-col justify-center">{children}</div>;
};

RegistrationForm.RightColumn = function RightColumn({ children }) {
  return <div className="w-1/2 bg-gray-50 p-8 flex flex-col justify-center border-l border-gray-100">{children}</div>;
};

// 4. The Reusable Pieces
RegistrationForm.Header = function Header({ title, subtitle }) {
  return (
    <div className="mb-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-2">{title}</h2>
      <p className="text-gray-500">{subtitle}</p>
    </div>
  );
};

RegistrationForm.Input = function Input({ name, label, placeholder }) {
  return (
    <div className="mb-5">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input 
        type="text" 
        name={name} 
        placeholder={placeholder} 
        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" 
        required 
      />
    </div>
  );
};

RegistrationForm.InputGroup = function InputGroup({ children }) {
  return <div className="grid grid-cols-2 gap-4 mb-5">{children}</div>;
};

// New: Searchable Dropdown using HTML5 Datalist
RegistrationForm.Select = function Select({ name, label, options, placeholder }) {
    return (
      <div className="mb-5">
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <input
          list={`${name}-list`}
          name={name}
          placeholder={placeholder}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          required
        />
        <datalist id={`${name}-list`}>
          {options.map((opt) => <option key={opt} value={opt} />)}
        </datalist>
      </div>
    );
  };

// 5. The Isolated Dropzone Logic
RegistrationForm.Dropzone = function Dropzone({ onFilesDropped }) {
    const [dragActive, setDragActive] = useState(false);
    const [fileCount, setFileCount] = useState(0);
    
    // Create a reference to our hidden file input
    const inputRef = useRef(null);
  
    const handleDrag = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.type === "dragenter" || e.type === "dragover") {
        setDragActive(true);
      } else if (e.type === "dragleave") {
        setDragActive(false);
      }
    };
  
    const handleDrop = (e) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        setFileCount(e.dataTransfer.files.length);
        if (onFilesDropped) onFilesDropped(e.dataTransfer.files);
      }
    };
  
    // Handle files selected via the file explorer window
    const handleChange = (e) => {
      e.preventDefault();
      if (e.target.files && e.target.files.length > 0) {
        setFileCount(e.target.files.length);
        if (onFilesDropped) onFilesDropped(e.target.files);
      }
    };
  
    // Trigger the hidden input when the dashed box is clicked
    const onBoxClick = () => {
      inputRef.current.click();
    };

    return (
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3 text-center">Dataset Images (Face Training)</label>
          <div 
            className={`border-2 border-dashed rounded-xl h-64 flex flex-col items-center justify-center transition-all duration-200 ease-in-out cursor-pointer ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white hover:bg-gray-50'}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={onBoxClick} // Added the click listener here
          >
            {/* The hidden file input */}
            <input 
              ref={inputRef}
              type="file"
              multiple
              accept="image/jpeg, image/png"
              onChange={handleChange}
              className="hidden"
            />
    
            <div className="text-center px-4 pointer-events-none">
              <svg className="mx-auto h-12 w-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 48 48">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" />
              </svg>
              <p className="text-sm text-gray-600 font-medium">
                {fileCount > 0 ? (
                  <span className="text-blue-600">{fileCount} file(s) ready for upload</span> 
                ) : (
                  "Drag & drop or click to select photos"
                )}
              </p>
              <p className="text-xs text-gray-500 mt-1">.JPG or .PNG up to 10MB</p>
            </div>
          </div>
        </div>
      );
    };

RegistrationForm.Submit = function Submit({ children, isLoading }) {
  return (
    <button 
      type="submit" 
      disabled={isLoading}
      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md disabled:opacity-50"
    >
      {isLoading ? 'Uploading to System...' : children}
    </button>
  );
};