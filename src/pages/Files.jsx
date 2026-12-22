import { useState, useEffect } from "react";
import "../styles/Files.css";

function Files() {
  const [files, setFiles] = useState([]);

  const getFiles = () => {
    // Позже здесь будем получать список файлов с сервера
  };

  useEffect(() => {
    getFiles();
  }, []);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);

    setFiles((prevFiles) => [...prevFiles, ...selectedFiles]);

    e.target.value = "";
  };

  return (
    <div className="page files-page">
      <h1>Files</h1>

      <div className="add-files-block">
        <label className="add-file-container">
          <input type="file" multiple onChange={handleFileChange} hidden />

          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v8M8 12h8" />
          </svg>

          <p>
            Add your first file here! Drag and drop or click to select files.
          </p>
        </label>
      </div>

      <div className="files-list">
        {files.map((file, index) => (
          <div className="file-item" key={`${file.name}-${index}`}>
            <p>{file.name}</p>
            <span>{(file.size / 1024).toFixed(1)} KB</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Files;
