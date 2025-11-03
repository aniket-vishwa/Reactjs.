import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, BarChart3, Heart, CheckCircle } from 'lucide-react';

interface Question {
  id: number;
  title: string;
  options: Array<{
    value: number;
    text: string;
    subId?: string;
  }>;
}

const questions: Question[] = [
  {
    id: 1,
    title: "Sadness",
    options: [
      { value: 0, text: "I do not feel sad." },
      { value: 1, text: "I feel sad much of the time." },
      { value: 2, text: "I am sad all the time." },
      { value: 3, text: "I am so sad or unhappy that I can't stand it." }
    ]
  },
  {
    id: 2,
    title: "Pessimism",
    options: [
      { value: 0, text: "I am not discouraged about my future." },
      { value: 1, text: "I feel more discouraged about my future than I used to." },
      { value: 2, text: "I do not expect things to work out for me." },
      { value: 3, text: "I feel my future is hopeless and will only get worse." }
    ]
  },
  {
    id: 3,
    title: "Past Failure",
    options: [
      { value: 0, text: "I do not feel like a failure." },
      { value: 1, text: "I have failed more than I should have." },
      { value: 2, text: "As I look back, I see a lot of failures." },
      { value: 3, text: "I feel I am a total failure as a person." }
    ]
  },
  {
    id: 4,
    title: "Loss of Pleasure",
    options: [
      { value: 0, text: "I get as much pleasure as I ever did from the things I enjoy." },
      { value: 1, text: "I don't enjoy things as much as I used to." },
      { value: 2, text: "I get very little pleasure from the things I used to enjoy." },
      { value: 3, text: "I can't get any pleasure from the things I used to enjoy." }
    ]
  },
  {
    id: 5,
    title: "Guilty Feelings",
    options: [
      { value: 0, text: "I don't feel particularly guilty." },
      { value: 1, text: "I feel guilty over many things I have done or should have done." },
      { value: 2, text: "I feel quite guilty most of the time." },
      { value: 3, text: "I feel guilty all of the time." }
    ]
  },
  {
    id: 6,
    title: "Punishment Feelings",
    options: [
      { value: 0, text: "I don't feel I am being punished." },
      { value: 1, text: "I feel I may be punished." },
      { value: 2, text: "I expect to be punished." },
      { value: 3, text: "I feel I am being punished." }
    ]
  },
  {
    id: 7,
    title: "Self-Dislike",
    options: [
      { value: 0, text: "I feel the same about myself as ever." },
      { value: 1, text: "I have lost confidence in myself." },
      { value: 2, text: "I am disappointed in myself." },
      { value: 3, text: "I dislike myself." }
    ]
  },
  {
    id: 8,
    title: "Self-Criticalness",
    options: [
      { value: 0, text: "I don't criticize or blame myself more than usual." },
      { value: 1, text: "I am more critical of myself than I used to be." },
      { value: 2, text: "I criticize myself for all of my faults." },
      { value: 3, text: "I blame myself for everything bad that happens." }
    ]
  },
  {
    id: 9,
    title: "Suicidal Thoughts or Wishes",
    options: [
      { value: 0, text: "I don't have any thoughts of killing myself." },
      { value: 1, text: "I have thoughts of killing myself, but I would not carry them out." },
      { value: 2, text: "I would like to kill myself." },
      { value: 3, text: "I would kill myself if I had the chance." }
    ]
  },
  {
    id: 10,
    title: "Crying",
    options: [
      { value: 0, text: "I don't cry anymore than I used to." },
      { value: 1, text: "I cry more than I used to." },
      { value: 2, text: "I cry over every little thing." },
      { value: 3, text: "I feel like crying, but I can't." }
    ]
  },
  {
    id: 11,
    title: "Agitation",
    options: [
      { value: 0, text: "I am no more restless or wound up than usual." },
      { value: 1, text: "I feel more restless or wound up than usual." },
      { value: 2, text: "I am so restless or agitated, it's hard to stay still." },
      { value: 3, text: "I am so restless or agitated that I have to keep moving or doing something." }
    ]
  },
  {
    id: 12,
    title: "Loss of Interest",
    options: [
      { value: 0, text: "I have not lost interest in other people or activities." },
      { value: 1, text: "I am less interested in other people or things than before." },
      { value: 2, text: "I have lost most of my interest in other people or things." },
      { value: 3, text: "It's hard to get interested in anything." }
    ]
  },
  {
    id: 13,
    title: "Indecisiveness",
    options: [
      { value: 0, text: "I make decisions about as well as ever." },
      { value: 1, text: "I find it more difficult to make decisions than usual." },
      { value: 2, text: "I have much greater difficulty in making decisions than I used to." },
      { value: 3, text: "I have trouble making any decisions." }
    ]
  },
  {
    id: 14,
    title: "Worthlessness",
    options: [
      { value: 0, text: "I do not feel I am worthless." },
      { value: 1, text: "I don't consider myself as worthwhile and useful as I used to." },
      { value: 2, text: "I feel more worthless as compared to others." },
      { value: 3, text: "I feel utterly worthless." }
    ]
  },
  {
    id: 15,
    title: "Loss of Energy",
    options: [
      { value: 0, text: "I have as much energy as ever." },
      { value: 1, text: "I have less energy than I used to have." },
      { value: 2, text: "I don't have enough energy to do very much." },
      { value: 3, text: "I don't have enough energy to do anything." }
    ]
  },
  {
    id: 16,
    title: "Changes in Sleeping Pattern",
    options: [
      { value: 0, text: "I have not experienced any change in my sleeping." },
      { value: 1, text: "I sleep somewhat more than usual.", subId: "a" },
      { value: 1, text: "I sleep somewhat less than usual.", subId: "b" },
      { value: 2, text: "I sleep a lot more than usual.", subId: "a" },
      { value: 2, text: "I sleep a lot less than usual.", subId: "b" },
      { value: 3, text: "I sleep most of the day.", subId: "a" },
      { value: 3, text: "I wake up 1-2 hours early and can't get back to sleep.", subId: "b" }
    ]
  },
  {
    id: 17,
    title: "Irritability",
    options: [
      { value: 0, text: "I am not more irritable than usual." },
      { value: 1, text: "I am more irritable than usual." },
      { value: 2, text: "I am much more irritable than usual." },
      { value: 3, text: "I am irritable all the time." }
    ]
  },
  {
    id: 18,
    title: "Changes in Appetite",
    options: [
      { value: 0, text: "I have not experienced any change in my appetite." },
      { value: 1, text: "My appetite is somewhat less than usual.", subId: "a" },
      { value: 1, text: "My appetite is somewhat greater than usual.", subId: "b" },
      { value: 2, text: "My appetite is much less than before.", subId: "a" },
      { value: 2, text: "My appetite is much greater than usual.", subId: "b" },
      { value: 3, text: "I have no appetite at all.", subId: "a" },
      { value: 3, text: "I crave food all the time.", subId: "b" }
    ]
  },
  {
    id: 19,
    title: "Concentration Difficulty",
    options: [
      { value: 0, text: "I can concentrate as well as ever." },
      { value: 1, text: "I can't concentrate as well as usual." },
      { value: 2, text: "It's hard to keep my mind on anything for very long." },
      { value: 3, text: "I find I can't concentrate on anything." }
    ]
  },
  {
    id: 20,
    title: "Tiredness or Fatigue",
    options: [
      { value: 0, text: "I am no more tired or fatigued than usual." },
      { value: 1, text: "I get more tired or fatigued more easily than usual." },
      { value: 2, text: "I am too tired or fatigued to do a lot of the things I used to do." },
      { value: 3, text: "I am too tired or fatigued to do most of the things I used to do." }
    ]
  },
  {
    id: 21,
    title: "Loss of Interest in Sex",
    options: [
      { value: 0, text: "I have not noticed any recent change in my interest in sex." },
      { value: 1, text: "I am less interested in sex than I used to be." },
      { value: 2, text: "I am much less interested in sex now." },
      { value: 3, text: "I have lost interest in sex completely." }
    ]
  }
];

function App() {
  const [currentStep, setCurrentStep] = useState<'welcome' | 'questions' | 'results'>('welcome');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleAnswer = (questionId: number, value: number) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentQuestion(prev => prev + 1);
        setIsTransitioning(false);
      }, 300);
    } else {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentStep('results');
        setIsTransitioning(false);
      }, 300);
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentQuestion(prev => prev - 1);
        setIsTransitioning(false);
      }, 300);
    }
  };

  const calculateScore = (): number => {
    let total = 0;
    for (const value of Object.values(answers)) {
      total += value as number;
    }
    return total;
  };

  const getResultLevel = (score: number) => {
    if (score <= 13) return { 
      level: 'Minimal Depression', 
      color: 'text-green-700', 
      bgColor: 'bg-green-50', 
      borderColor: 'border-green-200',
      customStyle: { color: 'var(--color-primary)' }
    };
    if (score <= 19) return { 
      level: 'Mild Depression', 
      color: 'text-yellow-600', 
      bgColor: 'bg-yellow-50', 
      borderColor: 'border-yellow-200',
      customStyle: {}
    };
    if (score <= 28) return { 
      level: 'Moderate Depression', 
      color: 'text-orange-600', 
      bgColor: 'bg-orange-50', 
      borderColor: 'border-orange-200',
      customStyle: {}
    };
    return { 
      level: 'Severe Depression', 
      color: 'text-red-600', 
      bgColor: 'bg-red-50', 
      borderColor: 'border-red-200',
      customStyle: { color: 'var(--color-danger)' }
    };
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  if (currentStep === 'welcome') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: `linear-gradient(to bottom right, var(--color-secondary), #e8f5e8)` }}>
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center transform transition-all duration-500 hover:scale-105">
          <div className="mb-6">
            <Heart className="w-16 h-16 mx-auto mb-4 animate-pulse" style={{ color: 'var(--color-primary)' }} />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Depression Assessment</h1>
            <p className="text-gray-600">A confidential self-assessment to help understand your mental health</p>
          </div>
          
          <div className="space-y-4 mb-8">
            <div className="rounded-lg p-4" style={{ backgroundColor: 'var(--color-secondary)' }}>
              <p className="text-sm" style={{ color: 'var(--color-primary)' }}>
                <strong>21 questions</strong> • <strong>5-10 minutes</strong> • <strong>Completely private</strong>
              </p>
            </div>
            <div className="text-xs text-gray-500 leading-relaxed">
              This assessment is based on the Beck Depression Inventory. Please answer honestly for the most accurate results. This is not a substitute for professional medical advice.
            </div>
          </div>

          <button
            onClick={() => setCurrentStep('questions')}
            className="w-full text-white py-3 px-6 rounded-lg font-medium transform transition-all duration-200 hover:scale-105 flex items-center justify-center group"
            style={{ backgroundColor: 'var(--color-primary)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#7ab03f'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--color-primary)'}
          >
            Begin Assessment
            <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    );
  }

  if (currentStep === 'questions') {
    const question = questions[currentQuestion];
    const hasAnswered = answers[question.id] !== undefined;

    return (
      <div className="min-h-screen p-4" style={{ background: `linear-gradient(to bottom right, var(--color-secondary), #e8f5e8)` }}>
        <div className="max-w-2xl mx-auto">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium" style={{ color: 'var(--color-primary)' }}>Question {currentQuestion + 1} of {questions.length}</span>
              <span className="text-sm text-gray-500">{Math.round(progress)}% Complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="h-2 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progress}%`, backgroundColor: 'var(--color-primary)' }}
              />
            </div>
          </div>

          {/* Question Card */}
          <div className={`bg-white rounded-2xl shadow-xl p-8 transform transition-all duration-300 ${
            isTransitioning ? 'opacity-0 translate-y-8' : 'opacity-100 translate-y-0'
          }`}>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                {question.title}
              </h2>
              <p className="text-gray-600 text-sm">Select the statement that best describes how you feel</p>
            </div>

            <div className="space-y-3">
              {question.options.map((option, index) => (
                <button
                  key={`${option.value}-${option.subId || index}`}
                  onClick={() => handleAnswer(question.id, option.value)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 hover:scale-[1.02] ${
                    answers[question.id] === option.value
                      ? 'border-green-500 text-green-800'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                  style={answers[question.id] === option.value ? { 
                    borderColor: 'var(--color-primary)', 
                    backgroundColor: 'var(--color-secondary)',
                    color: 'var(--color-primary)'
                  } : {}}
                >
                  <div className="flex items-center">
                    <div className={`w-4 h-4 rounded-full border-2 mr-3 flex items-center justify-center ${
                      answers[question.id] === option.value
                        ? 'border-green-500'
                        : 'border-gray-300'
                    }`}
                    style={answers[question.id] === option.value ? { 
                      borderColor: 'var(--color-primary)', 
                      backgroundColor: 'var(--color-primary)'
                    } : {}}>
                      {answers[question.id] === option.value && (
                        <div className="w-2 h-2 bg-white rounded-full" />
                      )}
                    </div>
                    <span className="text-sm leading-relaxed">{option.text}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Navigation */}
            <div className="flex justify-between mt-8">
              <button
                onClick={prevQuestion}
                disabled={currentQuestion === 0}
                className={`flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  currentQuestion === 0
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-gray-600 hover:bg-gray-100 hover:scale-105'
                }`}
              >
                <ChevronLeft className="w-5 h-5 mr-2" />
                Previous
              </button>

              <button
                onClick={nextQuestion}
                disabled={!hasAnswered}
                className={`flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  hasAnswered
                    ? 'text-white hover:scale-105'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
                style={hasAnswered ? { backgroundColor: 'var(--color-primary)' } : {}}
                onMouseEnter={(e) => hasAnswered && (e.currentTarget.style.backgroundColor = '#7ab03f')}
                onMouseLeave={(e) => hasAnswered && (e.currentTarget.style.backgroundColor = 'var(--color-primary)')}
              >
                {currentQuestion === questions.length - 1 ? 'View Results' : 'Next'}
                <ChevronRight className="w-5 h-5 ml-2" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Results Page
  const score = calculateScore();
  const result = getResultLevel(score);

  return (
    <div className="min-h-screen p-4" style={{ background: `linear-gradient(to bottom right, var(--color-secondary), #e8f5e8)` }}>
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center transform transition-all duration-500 hover:scale-105">
          <div className="mb-6">
            <CheckCircle className="w-16 h-16 mx-auto mb-4 animate-bounce" style={{ color: 'var(--color-primary)' }} />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Assessment Complete</h1>
            <p className="text-gray-600">Here are your results</p>
          </div>

          <div className="space-y-6">
            {/* Score Display */}
            <div className="rounded-xl p-6" style={{ backgroundColor: 'var(--color-secondary)' }}>
              <div className="flex items-center justify-center mb-4">
                <BarChart3 className="w-8 h-8 mr-3" style={{ color: 'var(--color-primary)' }} />
                <span className="text-2xl font-bold text-gray-800">Your Score: {score}</span>
              </div>
              <div className="text-sm text-gray-600">Out of 63 total points</div>
            </div>

            {/* Result Level */}
            <div className={`${result.bgColor} ${result.borderColor} border-2 rounded-xl p-6`}>
              <h2 className={`text-2xl font-bold mb-2`} style={result.customStyle}>
                {result.level}
              </h2>
              <div className="text-sm text-gray-600 mb-4">
                Score range: {score <= 13 ? '0-13' : score <= 19 ? '14-19' : score <= 28 ? '20-28' : '29-63'}
              </div>
            </div>

            {/* Recommendations */}
            <div className="rounded-xl p-6 text-left" style={{ backgroundColor: 'var(--color-secondary)' }}>
              <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--color-primary)' }}>Important Notes:</h3>
              <ul className="text-sm space-y-2" style={{ color: '#6b7c5a' }}>
                <li>• This assessment is for informational purposes only</li>
                <li>• It is not a substitute for professional medical advice</li>
                <li>• Please consult with a healthcare provider for proper diagnosis and treatment</li>
                {score > 13 && (
                  <li className="font-medium">• Consider reaching out to a mental health professional</li>
                )}
              </ul>
            </div>

            {/* Crisis Resources */}
            {score > 19 && (
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 text-left">
                <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--color-danger)' }}>Crisis Resources:</h3>
                <div className="text-sm space-y-2" style={{ color: 'var(--color-danger)' }}>
                  <p>If you're having thoughts of self-harm, please reach out immediately:</p>
                  <p><strong>National Suicide Prevention Lifeline:</strong> 988</p>
                  <p><strong>Crisis Text Line:</strong> Text HOME to 741741</p>
                  <p><strong>Emergency Services:</strong> 911</p>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => {
              setCurrentStep('welcome');
              setCurrentQuestion(0);
              setAnswers({});
            }}
            className="w-full mt-8 text-white py-3 px-6 rounded-lg font-medium transform transition-all duration-200 hover:scale-105"
            style={{ backgroundColor: 'var(--color-primary)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#7ab03f'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--color-primary)'}
          >
            Take Assessment Again
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;