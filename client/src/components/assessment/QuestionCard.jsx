import React, { useState } from 'react';

const QuestionCard = ({ 
  question, 
  onAnswer, 
  currentIndex, 
  totalQuestions,
  isLastQuestion = false 
}) => {
  const [selectedOption, setSelectedOption] = useState(question.answer || '');
  const [showExplanation, setShowExplanation] = useState(false);

  const handleOptionSelect = (value) => {
    setSelectedOption(value);
    onAnswer(question.id, value);
  };

  const getOptionStyle = (optionValue) => {
    const baseClasses = "w-full p-4 text-left rounded-lg border transition-all duration-200 ";
    
    if (selectedOption === optionValue) {
      return baseClasses + "border-blue-500 bg-blue-50 text-blue-700 shadow-sm";
    }
    
    return baseClasses + "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50";
  };

  const getOptionLabel = (index) => {
    const labels = {
      0: { text: "Not Implemented", color: "bg-red-100 text-red-800" },
      1: { text: "Partially Implemented", color: "bg-yellow-100 text-yellow-800" },
      2: { text: "Mostly Implemented", color: "bg-blue-100 text-blue-800" },
      3: { text: "Fully Implemented", color: "bg-green-100 text-green-800" },
      4: { text: "Not Applicable", color: "bg-gray-100 text-gray-800" }
    };
    return labels[index] || { text: `Option ${index + 1}`, color: "bg-gray-100 text-gray-800" };
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Question Header */}
      <div className="mb-6">
        <div className="flex justify-between items-start mb-2">
          <div>
            <span className="inline-block px-3 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full mb-2">
              ISO 27001:2022 - {question.domain}
            </span>
            <h3 className="text-lg font-semibold text-gray-900">
              {question.text}
            </h3>
          </div>
          <span className="text-sm font-medium text-gray-500">
            {currentIndex}/{totalQuestions}
          </span>
        </div>
        
        {question.description && (
          <p className="text-gray-600 text-sm mt-2">
            {question.description}
          </p>
        )}
      </div>

      {/* Options */}
      <div className="space-y-3 mb-6">
        {question.options.map((option, index) => {
          const label = getOptionLabel(index);
          return (
            <button
              key={index}
              onClick={() => handleOptionSelect(option.value)}
              className={getOptionStyle(option.value)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                    selectedOption === option.value 
                      ? 'border-blue-500 bg-blue-500' 
                      : 'border-gray-300'
                  }`}></div>
                  <span className="font-medium">{option.text}</span>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${label.color}`}>
                  {label.text}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Explanation & Help */}
      <div className="border-t border-gray-100 pt-4">
        <button
          onClick={() => setShowExplanation(!showExplanation)}
          className="flex items-center text-sm text-blue-600 hover:text-blue-700 font-medium"
        >
          <svg className={`w-4 h-4 mr-1 transition-transform ${showExplanation ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
          {showExplanation ? 'Hide Explanation' : 'Show ISO 27001 Context'}
        </button>
        
        {showExplanation && question.explanation && (
          <div className="mt-3 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">ISO 27001 Requirement:</h4>
            <p className="text-blue-800 text-sm">{question.explanation}</p>
            {question.reference && (
              <p className="text-blue-700 text-xs mt-2">
                <strong>Reference:</strong> {question.reference}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Navigation Hint */}
      {!isLastQuestion && (
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            Select an option to continue to the next question
          </p>
        </div>
      )}
    </div>
  );
};

export default QuestionCard;