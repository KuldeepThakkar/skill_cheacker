"use client";

import React, { useState, useEffect } from "react";
import WebcamMonitor from "@/components/WebcamMonitor";
import { Upload, Check, AlertTriangle, ArrowRight, Save } from "lucide-react";

interface Question {
    q: string;
    options: string[];
    a: number; // index of correct answer
    skill: string;
}

export default function AssessmentPage() {
    const [step, setStep] = useState<"upload" | "skills" | "quiz" | "result">("upload");
    const [file, setFile] = useState<File | null>(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [skills, setSkills] = useState<string[]>([]);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<number[]>([]);
    const [score, setScore] = useState(0);
    const [warnings, setWarnings] = useState<string[]>([]);

    const handleCheatDetected = (msg: string) => {
        setWarnings((prev) => [...prev, `${new Date().toLocaleTimeString()}: ${msg}`]);
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const analyzeCV = async () => {
        if (!file) return;
        setAnalyzing(true);

        const formData = new FormData();
        formData.append("file", file);

        try {
            const res = await fetch("http://localhost:8000/api/analyze-cv", {
                method: "POST",
                body: formData,
            });
            const data = await res.json();
            setSkills(data.skills);
            setStep("skills");
        } catch (err) {
            console.error(err);
            alert("Failed to analyze CV. Please try again.");
        } finally {
            setAnalyzing(false);
        }
    };

    const startQuiz = async () => {
        try {
            const res = await fetch("http://localhost:8000/api/generate-quiz", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ skills }),
            });
            const data = await res.json();
            setQuestions(data);
            setAnswers(new Array(data.length).fill(-1));
            setStep("quiz");
            enterFullscreen();
        } catch (err) {
            console.error(err);
            alert("Failed to generate quiz.");
        }
    };

    const enterFullscreen = () => {
        const elem = document.documentElement;
        if (elem.requestFullscreen) {
            elem.requestFullscreen();
        }
    };

    const handleAnswer = (optionIndex: number) => {
        const newAnswers = [...answers];
        newAnswers[currentQuestionIndex] = optionIndex;
        setAnswers(newAnswers);
    };

    const nextQuestion = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        } else {
            calculateScore();
            setStep("result");
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    };

    const calculateScore = () => {
        let s = 0;
        questions.forEach((q, i) => {
            if (q.a === answers[i]) {
                s++;
            }
        });
        setScore((s / questions.length) * 100);
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center p-4">
            {/* Webcam Monitor Always Active */}
            <WebcamMonitor onCheatDetected={handleCheatDetected} />

            <div className="w-full max-w-4xl mt-8">
                {step === "upload" && (
                    <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-slate-700 rounded-xl bg-slate-900/50">
                        <Upload className="w-16 h-16 text-blue-500 mb-4" />
                        <h2 className="text-2xl font-bold mb-2">Upload Your CV</h2>
                        <p className="text-slate-400 mb-6 text-center">
                            We'll analyze your skills and generate a custom assessment.
                        </p>
                        <input
                            type="file"
                            accept=".txt,.pdf,.docx"
                            onChange={handleFileUpload}
                            className="block w-full text-sm text-slate-400
                file:mr-4 file:py-2 file:px-4
                file:rounded-full file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-600 file:text-white
                file:cursor-pointer hover:file:bg-blue-700 mb-6"
                        />
                        <button
                            onClick={analyzeCV}
                            disabled={!file || analyzing}
                            className="px-8 py-3 bg-emerald-600 rounded-lg font-bold hover:bg-emerald-500 disabled:opacity-50 transition-all flex items-center gap-2"
                        >
                            {analyzing ? "Analyzing..." : "Start Analysis"} <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {step === "skills" && (
                    <div className="p-8 bg-slate-900 rounded-xl border border-slate-800">
                        <h2 className="text-3xl font-bold mb-6">Skills Detected</h2>
                        <div className="flex flex-wrap gap-3 mb-8">
                            {skills.map((skill, i) => (
                                <span key={i} className="px-4 py-2 bg-blue-900/50 text-blue-200 rounded-full border border-blue-800">
                                    {skill}
                                </span>
                            ))}
                        </div>
                        <div className="flex justify-end">
                            <button
                                onClick={startQuiz}
                                className="px-8 py-3 bg-blue-600 rounded-lg font-bold hover:bg-blue-500 transition-all"
                            >
                                Generate & Start Quiz
                            </button>
                        </div>
                    </div>
                )}

                {step === "quiz" && questions.length > 0 && (
                    <div className="p-8 bg-slate-900 rounded-xl border border-slate-800 relative">
                        <div className="absolute top-4 right-4 text-xs text-slate-500">
                            Question {currentQuestionIndex + 1} of {questions.length}
                        </div>

                        <div className="mb-2 text-blue-400 text-sm font-mono uppercase tracking-wider">
                            {questions[currentQuestionIndex].skill}
                        </div>

                        <h3 className="text-xl font-medium mb-6">
                            {questions[currentQuestionIndex].q}
                        </h3>

                        <div className="space-y-3 mb-8">
                            {questions[currentQuestionIndex].options.map((opt, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleAnswer(i)}
                                    className={`w-full text-left p-4 rounded-lg border transition-all ${answers[currentQuestionIndex] === i
                                            ? "bg-blue-900/40 border-blue-500 text-blue-100"
                                            : "bg-slate-800/50 border-slate-700 hover:bg-slate-800 hover:border-slate-600"
                                        }`}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>

                        <div className="flex justify-between items-center">
                            <div className="flex gap-1">
                                {questions.map((_, i) => (
                                    <div
                                        key={i}
                                        className={`w-2 h-2 rounded-full ${i === currentQuestionIndex ? "bg-white" :
                                                i < currentQuestionIndex ? "bg-blue-500" : "bg-slate-700"
                                            }`}
                                    />
                                ))}
                            </div>

                            <button
                                onClick={nextQuestion}
                                disabled={answers[currentQuestionIndex] === -1}
                                className="px-6 py-2 bg-white text-black font-semibold rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {currentQuestionIndex === questions.length - 1 ? "Finish" : "Next"}
                            </button>
                        </div>
                    </div>
                )}

                {step === "result" && (
                    <div className="text-center p-12 bg-slate-900 rounded-xl border border-slate-800">
                        <div className="inline-block p-4 rounded-full bg-emerald-900/30 mb-6">
                            <Check className="w-12 h-12 text-emerald-500" />
                        </div>
                        <h2 className="text-4xl font-bold mb-2">Assessment Complete</h2>
                        <p className="text-slate-400 mb-8">Your results have been processed.</p>

                        <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 mb-8">
                            {score.toFixed(0)}%
                        </div>

                        <div className="grid gap-4 max-w-sm mx-auto mb-8">
                            {warnings.length > 0 ? (
                                <div className="p-4 bg-red-900/20 border border-red-900 rounded-lg text-left">
                                    <div className="flex items-center gap-2 text-red-500 font-bold mb-2">
                                        <AlertTriangle className="w-4 h-4" /> Integrity Report
                                    </div>
                                    <ul className="text-xs text-red-300 space-y-1">
                                        {warnings.map((w, i) => (
                                            <li key={i}>{w}</li>
                                        ))}
                                    </ul>
                                </div>
                            ) : (
                                <div className="p-4 bg-emerald-900/20 border border-emerald-900 rounded-lg text-emerald-400 text-sm">
                                    No suspicious activity detected.
                                </div>
                            )}
                        </div>

                        <button
                            onClick={() => window.location.reload()}
                            className="px-8 py-3 bg-slate-800 rounded-lg hover:bg-slate-700 transition"
                        >
                            Back to Home
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
