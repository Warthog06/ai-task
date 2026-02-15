import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle2, Circle, Loader2, Target, ChevronDown, ChevronRight, Upload, LogIn, LogOut, User, Plus, Trash2, Download } from 'lucide-react';

export default function AIGoalPlanner() {
  const [goal, setGoal] = useState('');
  const [timeframe, setTimeframe] = useState('');
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expandedPhases, setExpandedPhases] = useState(new Set());
  
  // User account state
  const [username, setUsername] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState('');
  const [showLogin, setShowLogin] = useState(false);
  const [savedPlans, setSavedPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(false);

  // Load user session and plans on mount
  useEffect(() => {
    loadUserSession();
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      loadSavedPlans();
    }
  }, [isLoggedIn]);

  const loadUserSession = async () => {
    try {
      const session = await window.storage.get('current_user');
      if (session && session.value) {
        const userData = JSON.parse(session.value);
        setCurrentUser(userData.username);
        setIsLoggedIn(true);
      }
    } catch (err) {
      // No active session
    }
  };

  const loadSavedPlans = async () => {
    if (!currentUser) return;
    
    setLoadingPlans(true);
    try {
      const plansList = await window.storage.list(`plans:${currentUser}:`);
      if (plansList && plansList.keys) {
        const plans = await Promise.all(
          plansList.keys.map(async (key) => {
            try {
              const planData = await window.storage.get(key);
              if (planData && planData.value) {
                return JSON.parse(planData.value);
              }
            } catch (err) {
              return null;
            }
          })
        );
        setSavedPlans(plans.filter(p => p !== null).sort((a, b) => b.createdAt - a.createdAt));
      }
    } catch (err) {
      console.error('Error loading plans:', err);
    } finally {
      setLoadingPlans(false);
    }
  };

  const handleLogin = async () => {
    if (!username.trim()) {
      setError('Please enter a username');
      return;
    }

    try {
      await window.storage.set('current_user', JSON.stringify({ username: username.trim() }));
      setCurrentUser(username.trim());
      setIsLoggedIn(true);
      setShowLogin(false);
      setUsername('');
      setError('');
    } catch (err) {
      setError('Failed to login. Please try again.');
    }
  };

  const handleLogout = async () => {
    try {
      await window.storage.delete('current_user');
      setIsLoggedIn(false);
      setCurrentUser('');
      setSavedPlans([]);
      setPlan(null);
    } catch (err) {
      setError('Failed to logout');
    }
  };

  const savePlan = async (planToSave) => {
    if (!isLoggedIn || !currentUser) {
      setError('Please log in to save plans');
      return;
    }

    try {
      const planId = Date.now();
      const planData = {
        id: planId,
        plan: planToSave,
        goal: goal,
        timeframe: timeframe,
        createdAt: planId
      };
      
      await window.storage.set(`plans:${currentUser}:${planId}`, JSON.stringify(planData));
      await loadSavedPlans();
    } catch (err) {
      setError('Failed to save plan');
    }
  };

  const deletePlan = async (planId) => {
    try {
      await window.storage.delete(`plans:${currentUser}:${planId}`);
      await loadSavedPlans();
    } catch (err) {
      setError('Failed to delete plan');
    }
  };

  const loadPlan = (savedPlan) => {
    setPlan(savedPlan.plan);
    setGoal(savedPlan.goal);
    setTimeframe(savedPlan.timeframe);
    setExpandedPhases(new Set([0]));
  };

  const togglePhase = (phaseIndex) => {
    const newExpanded = new Set(expandedPhases);
    if (newExpanded.has(phaseIndex)) {
      newExpanded.delete(phaseIndex);
    } else {
      newExpanded.add(phaseIndex);
    }
    setExpandedPhases(newExpanded);
  };

  const generatePlan = async () => {
    if (!goal.trim()) {
      setError('Please enter a goal');
      return;
    }

    setLoading(true);
    setError('');
    setPlan(null);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4000,
          messages: [
            {
              role: 'user',
              content: `Create a detailed, actionable plan to achieve this goal: "${goal}"${timeframe ? ` in ${timeframe}` : ''}.

Break this down into a structured plan with:
1. Major phases/milestones (3-6 key stages)
2. Specific tasks within each phase
3. Estimated timeframes for each phase
4. Any prerequisites or dependencies

Format your response as valid JSON only (no markdown, no preamble) with this structure:
{
  "goalTitle": "string",
  "totalDuration": "string",
  "overview": "brief 1-2 sentence description",
  "phases": [
    {
      "title": "string",
      "duration": "string",
      "description": "string",
      "tasks": [
        {
          "task": "string",
          "details": "string (optional additional context)"
        }
      ]
    }
  ],
  "tips": ["string", "string"]
}`
            }
          ]
        })
      });

      const data = await response.json();
      
      if (data.content && data.content[0] && data.content[0].text) {
        const responseText = data.content[0].text.trim();
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        
        if (jsonMatch) {
          const parsedPlan = JSON.parse(jsonMatch[0]);
          setPlan(parsedPlan);
          setExpandedPhases(new Set([0]));
          
          if (isLoggedIn) {
            await savePlan(parsedPlan);
          }
        } else {
          throw new Error('Invalid response format');
        }
      } else {
        throw new Error('Unexpected response structure');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Failed to generate plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const exportToGoogleCalendar = () => {
    if (!plan) return;

    // Calculate start date (today)
    const startDate = new Date();
    let currentDate = new Date(startDate);
    
    // Create iCal format
    let icalContent = 'BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//AI Goal Planner//EN\nCALSCALE:GREGORIAN\nMETHOD:PUBLISH\n';
    
    plan.phases.forEach((phase, phaseIndex) => {
      // Parse duration to get days (simplified parsing)
      let phaseDays = 30; // default
      const durationLower = phase.duration.toLowerCase();
      if (durationLower.includes('week')) {
        const weeks = parseInt(durationLower) || 1;
        phaseDays = weeks * 7;
      } else if (durationLower.includes('month')) {
        const months = parseInt(durationLower) || 1;
        phaseDays = months * 30;
      } else if (durationLower.includes('day')) {
        phaseDays = parseInt(durationLower) || 30;
      }

      // Add phase as an event
      const phaseStart = new Date(currentDate);
      const phaseEnd = new Date(currentDate);
      phaseEnd.setDate(phaseEnd.getDate() + phaseDays);

      const formatDate = (date) => {
        return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      };

      icalContent += `BEGIN:VEVENT\n`;
      icalContent += `UID:phase-${phaseIndex}-${Date.now()}@aigoalplanner\n`;
      icalContent += `DTSTAMP:${formatDate(new Date())}\n`;
      icalContent += `DTSTART:${formatDate(phaseStart)}\n`;
      icalContent += `DTEND:${formatDate(phaseEnd)}\n`;
      icalContent += `SUMMARY:${plan.goalTitle} - Phase ${phaseIndex + 1}: ${phase.title}\n`;
      icalContent += `DESCRIPTION:${phase.description}\\n\\nTasks:\\n${phase.tasks.map(t => `- ${t.task}`).join('\\n')}\n`;
      icalContent += `STATUS:CONFIRMED\n`;
      icalContent += `END:VEVENT\n`;

      // Add individual tasks as events within the phase
      const taskDuration = Math.floor(phaseDays / phase.tasks.length);
      phase.tasks.forEach((task, taskIndex) => {
        const taskStart = new Date(phaseStart);
        taskStart.setDate(taskStart.getDate() + (taskIndex * taskDuration));
        const taskEnd = new Date(taskStart);
        taskEnd.setDate(taskEnd.getDate() + 1);

        icalContent += `BEGIN:VEVENT\n`;
        icalContent += `UID:task-${phaseIndex}-${taskIndex}-${Date.now()}@aigoalplanner\n`;
        icalContent += `DTSTAMP:${formatDate(new Date())}\n`;
        icalContent += `DTSTART:${formatDate(taskStart)}\n`;
        icalContent += `DTEND:${formatDate(taskEnd)}\n`;
        icalContent += `SUMMARY:${task.task}\n`;
        icalContent += `DESCRIPTION:Phase ${phaseIndex + 1}: ${phase.title}${task.details ? `\\n\\n${task.details}` : ''}\n`;
        icalContent += `STATUS:CONFIRMED\n`;
        icalContent += `END:VEVENT\n`;
      });

      currentDate = new Date(phaseEnd);
    });

    icalContent += 'END:VCALENDAR';

    // Create download link
    const blob = new Blob([icalContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${plan.goalTitle.replace(/[^a-z0-9]/gi, '_')}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (showLogin) {
        handleLogin();
      } else {
        generatePlan();
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header with Account */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-10 h-10 text-indigo-600" />
              <h1 className="text-4xl font-bold text-gray-800">AI Goal Planner</h1>
            </div>
            <p className="text-gray-600">Transform your big goals into actionable roadmaps</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-4">
            {isLoggedIn ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-gray-700">
                  <User className="w-5 h-5" />
                  <span className="font-medium">{currentUser}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-gray-600 hover:text-red-600 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-sm">Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowLogin(!showLogin)}
                className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium"
              >
                <LogIn className="w-5 h-5" />
                Login
              </button>
            )}
          </div>
        </div>

        {/* Login Modal */}
        {showLogin && !isLoggedIn && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Login to Save Your Plans</h2>
            <div className="space-y-4">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter username"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <div className="flex gap-3">
                <button
                  onClick={handleLogin}
                  className="flex-1 bg-indigo-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-indigo-700"
                >
                  Login
                </button>
                <button
                  onClick={() => setShowLogin(false)}
                  className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Input Section */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    What's your goal?
                  </label>
                  <input
                    type="text"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="e.g., Obtain a Private Pilot License, Run a marathon, Learn Spanish"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Timeframe (optional)
                  </label>
                  <input
                    type="text"
                    value={timeframe}
                    onChange={(e) => setTimeframe(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="e.g., 1 year, 6 months, 90 days"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <button
                  onClick={generatePlan}
                  disabled={loading}
                  className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Generating your plan...
                    </>
                  ) : (
                    <>
                      <Target className="w-5 h-5" />
                      Generate Action Plan
                    </>
                  )}
                </button>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                  </div>
                )}
              </div>
            </div>

            {/* Plan Display */}
            {plan && (
              <div className="bg-white rounded-lg shadow-lg p-6 animate-fadeIn">
                {/* Plan Header */}
                <div className="border-b border-gray-200 pb-4 mb-6">
                  <div className="flex items-start justify-between mb-2">
                    <h2 className="text-2xl font-bold text-gray-800">{plan.goalTitle}</h2>
                    <button
                      onClick={exportToGoogleCalendar}
                      className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      <Download className="w-4 h-4" />
                      Export to Calendar
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 mb-2">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm font-medium">{plan.totalDuration}</span>
                  </div>
                  <p className="text-gray-600">{plan.overview}</p>
                </div>

                {/* Phases */}
                <div className="space-y-4">
                  {plan.phases.map((phase, phaseIndex) => {
                    const isExpanded = expandedPhases.has(phaseIndex);
                    
                    return (
                      <div key={phaseIndex} className="border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() => togglePhase(phaseIndex)}
                          className="w-full px-4 py-3 bg-gradient-to-r from-indigo-50 to-blue-50 hover:from-indigo-100 hover:to-blue-100 transition-colors flex items-start gap-3"
                        >
                          <div className="flex-shrink-0 mt-1">
                            {isExpanded ? (
                              <ChevronDown className="w-5 h-5 text-indigo-600" />
                            ) : (
                              <ChevronRight className="w-5 h-5 text-indigo-600" />
                            )}
                          </div>
                          <div className="flex-1 text-left">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="bg-indigo-600 text-white text-xs font-bold px-2 py-1 rounded">
                                Phase {phaseIndex + 1}
                              </span>
                              <h3 className="text-lg font-semibold text-gray-800">{phase.title}</h3>
                            </div>
                            <p className="text-sm text-gray-600">{phase.duration}</p>
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="p-4 bg-white">
                            <p className="text-gray-700 mb-4">{phase.description}</p>
                            
                            <div className="space-y-2">
                              {phase.tasks.map((task, taskIndex) => (
                                <div key={taskIndex} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                  <Circle className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                                  <div className="flex-1">
                                    <p className="text-gray-800 font-medium">{task.task}</p>
                                    {task.details && (
                                      <p className="text-sm text-gray-600 mt-1">{task.details}</p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Tips */}
                {plan.tips && plan.tips.length > 0 && (
                  <div className="mt-6 bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                    <h3 className="font-semibold text-indigo-900 mb-2">💡 Pro Tips</h3>
                    <ul className="space-y-1">
                      {plan.tips.map((tip, index) => (
                        <li key={index} className="text-sm text-indigo-800 flex items-start gap-2">
                          <span className="text-indigo-600 mt-0.5">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar - Saved Plans */}
          {isLoggedIn && (
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-lg p-6 sticky top-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Your Saved Plans</h3>
                
                {loadingPlans ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
                  </div>
                ) : savedPlans.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-8">No saved plans yet. Create your first goal plan!</p>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {savedPlans.map((savedPlan) => (
                      <div
                        key={savedPlan.id}
                        className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            onClick={() => loadPlan(savedPlan)}
                            className="flex-1 text-left"
                          >
                            <h4 className="font-medium text-gray-800 text-sm mb-1">
                              {savedPlan.plan.goalTitle}
                            </h4>
                            <p className="text-xs text-gray-500">
                              {new Date(savedPlan.createdAt).toLocaleDateString()}
                            </p>
                          </button>
                          <button
                            onClick={() => deletePlan(savedPlan.id)}
                            className="text-red-500 hover:text-red-700 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
