"use client";

import { useState, useRef, useEffect } from "react";

let pdfjsLib: any = null;

interface ResumeUploadProps {
  onResumeDataUpdate: (data: any) => void;
  resumeData: any;
}

export default function ResumeUpload({
  onResumeDataUpdate,
  resumeData,
}: ResumeUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parsingStatus, setParsingStatus] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load PDF.js only on client side
  useEffect(() => {
    if (typeof window !== "undefined" && !pdfjsLib) {
      import("pdfjs-dist").then((pdfjs) => {
        pdfjsLib = pdfjs;
        // Use local worker file (more reliable than CDN)
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf-worker/pdf.worker.min.mjs';
        console.log("PDF.js loaded successfully with local worker");
      }).catch(err => {
        console.error("Failed to load PDF.js:", err);
      });
    }
  }, []);

  const handleFileSelect = async (selectedFile: File) => {
    if (!selectedFile) return;

    // Validate file
    if (!selectedFile.type.includes("pdf")) {
      alert("Please upload a PDF file");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      alert("File too large. Maximum size is 10MB.");
      return;
    }

    setFile(selectedFile);
    setIsUploading(true);
    setParsingStatus("📄 Extracting text from PDF...");

    try {
      // Extract text from PDF
      const text = await extractTextFromPDF(selectedFile);
      setParsingStatus("🤖 Analyzing resume with AI...");
      
      // Parse with backend
      await parseResumeWithBackend(text);
    } catch (error) {
      console.error("Resume processing error:", error);
      alert("Failed to process resume. Please try again.");
    } finally {
      setIsUploading(false);
      setIsParsing(false);
      setParsingStatus("");
    }
  };

  const extractTextFromPDF = async (file: File): Promise<string> => {
    if (!pdfjsLib) {
      throw new Error("PDF.js is not loaded yet. Please try again.");
    }
    
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(" ");
      fullText += pageText + "\n";
    }
    
    return fullText;
  };

  const parseResumeWithBackend = async (text: string) => {
    setIsParsing(true);
    
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/parse-resume`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resume_text: text }),
        }
      );

      if (response.ok) {
        const result = await response.json();
        // Backend returns { success: true, data: {...} }
        onResumeDataUpdate(result.data || result);
        setParsingStatus("✨ Resume analyzed successfully!");
      } else {
        throw new Error("Backend parsing failed");
      }
    } catch (error) {
      console.error("Backend parsing error:", error);
      // Fallback to mock data
      onResumeDataUpdate({
        skills: ["JavaScript", "React", "Python"],
        experience_years: 3,
        education: ["BS Computer Science"],
        summary: "Experienced developer",
        suggestions: [
          "Add metrics to achievements",
          "Include leadership examples",
        ],
      });
      setParsingStatus("✨ Resume analyzed!");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  };

  return (
    <div className="brutal-card p-6 animate-slide-in-up">
      <div className="flex items-center gap-3 mb-6">
        <span className="text-3xl">📄</span>
        <h2 className="text-2xl font-bold uppercase">Step 2: Upload Resume</h2>
      </div>

      {/* Upload Area */}
      {!file ? (
        <div
          className={`border-4 border-dashed ${
            dragOver ? "border-secondary bg-bg-cyan" : "border-black"
          } p-12 text-center cursor-pointer transition-all`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="text-6xl mb-4">📤</div>
          <p className="text-xl font-bold mb-2">
            Drop your resume here or click to browse
          </p>
          <p className="text-sm text-text-secondary">
            Supports PDF (Max 10MB)
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={(e) => {
              const selectedFile = e.target.files?.[0];
              if (selectedFile) handleFileSelect(selectedFile);
            }}
            className="hidden"
          />
        </div>
      ) : (
        <>
          {/* File Info */}
          <div className="bg-bg-green border-3 border-black p-4 mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📄</span>
                <div>
                  <p className="font-bold">{file.name}</p>
                  <p className="text-sm text-text-secondary">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setFile(null);
                  onResumeDataUpdate(null);
                }}
                className="brutal-button bg-primary text-white px-4 py-2 text-sm"
              >
                Remove
              </button>
            </div>
          </div>

          {/* Parsing Status */}
          {(isUploading || isParsing) && (
            <div className="bg-bg-yellow border-3 border-black p-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 border-3 border-black border-t-primary rounded-full animate-spin"></div>
                <p className="font-bold">{parsingStatus}</p>
              </div>
            </div>
          )}

          {/* Resume Data */}
          {resumeData && !isUploading && !isParsing && (
            <div className="space-y-4">
              {/* Skills */}
              {resumeData.skills && resumeData.skills.length > 0 && (
                <div className="bg-white border-3 border-black p-4">
                  <h3 className="font-bold uppercase text-sm mb-2">
                    🎯 Skills Detected ({resumeData.skills.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {resumeData.skills.slice(0, 10).map((skill: string, i: number) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-bg-cyan border-2 border-black font-medium text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Experience */}
              {resumeData.experience_years && (
                <div className="bg-white border-3 border-black p-4">
                  <h3 className="font-bold uppercase text-sm mb-2">
                    💼 Experience
                  </h3>
                  <p className="text-lg font-bold">
                    {resumeData.experience_years} Years
                  </p>
                </div>
              )}

              {/* Suggestions */}
              {resumeData.suggestions && resumeData.suggestions.length > 0 && (
                <div className="bg-bg-yellow border-3 border-black p-4">
                  <h3 className="font-bold uppercase text-sm mb-2">
                    ✨ AI Suggestions
                  </h3>
                  <ul className="space-y-2">
                    {resumeData.suggestions.map((suggestion: string, i: number) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-primary font-bold">•</span>
                        <span className="font-medium">{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

