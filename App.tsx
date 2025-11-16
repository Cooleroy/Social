

import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  BufferLogo, ChevronDown, ArrowRight, Check,
  ButterflyIcon, FacebookIcon, GoogleMyBusinessIcon, InstagramIcon, LinkedInIcon, MastodonIcon, 
  PinterestIcon, ShopifyIcon, TikTokIcon, ThreadsIcon, TwitterXIcon, YouTubeIcon,
  GoogleIcon, AppleIcon, CloseIcon, SpinnerIcon, CalendarIcon, ChartBarIcon, ChatBubbleIcon, PlusIcon,
  ImageIcon, SparklesIcon, GlobeAltIcon, TagIcon, ArrowLeftIcon, UsersIcon, CursorClickIcon,
  UserCircleIcon, LockClosedIcon, BellIcon, SunIcon, MoonIcon, ExclamationTriangleIcon
} from './components/Icons';

// --- TYPES ---
interface User {
  name: string;
  email: string;
  avatarUrl?: string;
}

interface QueueItem {
  id: number;
  text: string;
  schedule: Date;
  platforms: string[];
  colorClass: string;
}

// --- MOCK DATA ---
const getMockQueueData = (): QueueItem[] => {
    const today = new Date();
    const MONDAY = 1;
    const TUESDAY = 2;
    const FRIDAY = 5;

    const getNextDayOfWeek = (date: Date, dayOfWeek: number) => { // 0=Sun, 1=Mon, ...
        const resultDate = new Date(date.getTime());
        const currentDay = date.getDay();
        let diff = dayOfWeek - currentDay;
        if (diff <= 0) {
            diff += 7;
        }
        resultDate.setDate(date.getDate() + diff);
        return resultDate;
    };
    
    const nextMonday = getNextDayOfWeek(today, MONDAY);
    nextMonday.setHours(10, 0, 0, 0);

    const nextTuesday = getNextDayOfWeek(today, TUESDAY);
    nextTuesday.setHours(14, 30, 0, 0);
    
    const nextFriday = getNextDayOfWeek(today, FRIDAY);
    nextFriday.setHours(9, 0, 0, 0);

    const nextWeekTuesday = new Date(nextTuesday);
    nextWeekTuesday.setDate(nextTuesday.getDate() + 7);
    nextWeekTuesday.setHours(18, 0, 0, 0);

    return [
        {
            id: 1,
            text: '"Exciting news coming next week! Stay tuned..."',
            schedule: nextMonday,
            platforms: ['Twitter', 'Facebook'],
            colorClass: 'bg-blue-100',
        },
        {
            id: 2,
            text: 'A look behind the scenes of our new project.',
            schedule: nextTuesday,
            platforms: ['Instagram'],
            colorClass: 'bg-pink-100',
        },
        {
            id: 3,
            text: 'Our weekly roundup is here!',
            schedule: nextFriday,
            platforms: ['LinkedIn', 'Facebook'],
            colorClass: 'bg-indigo-100',
        },
        {
            id: 4,
            text: 'Live Q&A session announcement.',
            schedule: nextWeekTuesday,
            platforms: ['YouTube', 'Facebook'],
            colorClass: 'bg-red-100',
        }
    ];
};
const mockQueueData = getMockQueueData();


// --- CUSTOM HOOKS ---
function useOnScreen(ref: React.RefObject<HTMLElement>, options: IntersectionObserverInit = { threshold: 0.1 }) {
  const [isIntersecting, setIntersecting] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIntersecting(true);
        observer.unobserve(entry.target);
      }
    }, options);

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [ref, options]);

  return isIntersecting;
}

// --- UTILITY COMPONENTS ---
const Animated: React.FC<{children: React.ReactNode, className?: string, id?: string}> = ({ children, className, id }) => {
    const ref = useRef<HTMLDivElement>(null);
    const onScreen = useOnScreen(ref);
    return (
        <div 
            id={id}
            ref={ref}
            className={`${className || ''} transition-all duration-700 ease-out ${onScreen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}
        >
            {children}
        </div>
    );
};

// --- MAIN APP COMPONENT ---
const App: React.FC = () => {
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [page, setPage] = useState('home');
  const [isCreatePostModalOpen, setCreatePostModalOpen] = useState(false);

  const handleGoogleLogin = async () => {
    // Simulate API call to Google
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // On success, set user and close modal
    const mockUser: User = {
      name: 'Alex Doe',
      email: 'alex.doe@example.com',
      avatarUrl: `https://ui-avatars.com/api/?name=Alex+Doe&background=a3e635&color=1f2937&bold=true`,
    };
    setCurrentUser(mockUser);
    setLoginModalOpen(false);
    setPage('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setPage('home');
  };

  return (
    <div className="bg-[#F9F9F7] text-gray-800 font-sans">
      <Header 
        onLoginClick={() => setLoginModalOpen(true)}
        currentUser={currentUser}
        onLogout={handleLogout}
        setPage={setPage}
        page={page}
      />
      
      {page === 'home' && <HomePage />}
      {page === 'dashboard' && currentUser && <DashboardPage user={currentUser} onCreatePost={() => setCreatePostModalOpen(true)} setPage={setPage} />}
      {page === 'calendar' && currentUser && <CalendarPage user={currentUser} onCreatePost={() => setCreatePostModalOpen(true)} queueItems={mockQueueData} />}
      {page === 'analytics' && currentUser && <AnalyticsPage user={currentUser} />}
      {page === 'settings' && currentUser && <SettingsPage user={currentUser} />}


      {isLoginModalOpen && (
        <LoginModal 
          isOpen={isLoginModalOpen} 
          onClose={() => setLoginModalOpen(false)} 
          onGoogleLogin={handleGoogleLogin}
        />
      )}
      
      {isCreatePostModalOpen && currentUser && (
        <CreatePostModal 
          isOpen={isCreatePostModalOpen} 
          onClose={() => setCreatePostModalOpen(false)}
          user={currentUser}
        />
      )}
    </div>
  );
};


// --- UI COMPONENTS ---

const Header: React.FC<{ 
  onLoginClick: () => void; 
  currentUser: User | null;
  onLogout: () => void;
  setPage: (page: string) => void;
  page: string;
}> = ({ onLoginClick, currentUser, onLogout, setPage, page }) => {
  const [isMenuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setPage('home'); // Ensure we are on the home page to see the sections
    // Use timeout to allow React to re-render if page changed, before we try to scroll.
    setTimeout(() => {
        const element = document.querySelector(href);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    }, 0);
  };
  
  const NavLink: React.FC<{href: string; children: React.ReactNode; hasChevron?: boolean; className?: string}> = ({ href, children, hasChevron, className }) => (
    <a 
      href={href} 
      onClick={(e) => handleLinkClick(e, href)} 
      className={`flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200 py-2 ${className}`}
    >
      {children}
      {hasChevron && <ChevronDown className="h-4 w-4 ml-1" />}
    </a>
  );

  const DropdownItem: React.FC<{href: string; children: React.ReactNode}> = ({ href, children }) => (
    <a href={href} onClick={(e) => handleLinkClick(e, href)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 whitespace-nowrap">
      {children}
    </a>
  );
  
  const DropdownMenu: React.FC<{ title: string; href: string; children: React.ReactNode }> = ({ title, href, children }) => {
    return (
        <div className="relative group">
            <NavLink href={href} hasChevron>{title}</NavLink>
            <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-200 pointer-events-none group-hover:pointer-events-auto z-20">
                <div className="bg-white rounded-md shadow-lg py-1 border border-gray-200">
                    {children}
                </div>
            </div>
        </div>
    )
  }

  return (
    <header className="sticky top-0 bg-white/80 backdrop-blur-md z-50 border-b border-gray-200">
      <div className="container mx-auto px-6 py-2 flex justify-between items-center">
        <div className="flex items-center space-x-8">
          {currentUser && page !== 'dashboard' && page !== 'home' ? (
            <button
              onClick={() => setPage('dashboard')}
              className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-semibold transition-colors"
              aria-label="Back to dashboard"
            >
              <ArrowLeftIcon className="h-5 w-5" />
              <span className="hidden sm:inline">Back to Dashboard</span>
            </button>
          ) : (
            <button onClick={() => setPage(currentUser ? 'dashboard' : 'home')} aria-label="Go to homepage">
              <BufferLogo className="h-8 w-auto" />
            </button>
          )}

          {!currentUser && (
            <nav className="hidden md:flex items-center space-x-6">
              <DropdownMenu title="Features" href="#features">
                <DropdownItem href="#publishing">Publishing</DropdownItem>
                <DropdownItem href="#analytics">Analytics</DropdownItem>
                <DropdownItem href="#engagement">Engagement</DropdownItem>
                <DropdownItem href="#start-page">Start Page</DropdownItem>
                <DropdownItem href="#ai-assistant">AI Assistant</DropdownItem>
              </DropdownMenu>
              <DropdownMenu title="Channels" href="#channels">
                <DropdownItem href="#channels">Facebook</DropdownItem>
                <DropdownItem href="#channels">Google Business</DropdownItem>
                <DropdownItem href="#channels">Instagram</DropdownItem>
                <DropdownItem href="#channels">LinkedIn</DropdownItem>
                <DropdownItem href="#channels">Mastodon</DropdownItem>
                <DropdownItem href="#channels">Pinterest</DropdownItem>
                <DropdownItem href="#channels">Shopify</DropdownItem>
                <DropdownItem href="#channels">TikTok</DropdownItem>
                <DropdownItem href="#channels">X (Twitter)</DropdownItem>
              </DropdownMenu>
              <NavLink href="#pricing">Pricing</NavLink>
              <NavLink href="#blog">Blog</NavLink>
            </nav>
          )}
        </div>
        <div className="flex items-center space-x-4">
          {currentUser ? (
            <div className="relative" ref={menuRef}>
              <button onClick={() => setMenuOpen(!isMenuOpen)} className="flex items-center space-x-2">
                <img src={currentUser.avatarUrl} alt="User Avatar" className="h-8 w-8 rounded-full" />
                <span className="hidden sm:inline text-sm font-medium">{currentUser.name}</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10 border border-gray-200">
                  <div className="px-4 py-2 text-sm text-gray-700 border-b">
                    <p className="font-semibold">{currentUser.name}</p>
                    <p className="text-xs text-gray-500 truncate">{currentUser.email}</p>
                  </div>
                  <button onClick={() => { setPage('dashboard'); setMenuOpen(false); }} className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Dashboard</button>
                  <button onClick={() => { setPage('settings'); setMenuOpen(false); }} className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Settings</button>
                  <button 
                    onClick={() => {
                      onLogout();
                      setMenuOpen(false);
                    }}
                    className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 border-t"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <button onClick={onLoginClick} className="text-gray-600 hover:text-gray-900 text-sm transition-colors duration-200">Log in</button>
              <a href="#" className="bg-lime-400 hover:bg-lime-500 text-gray-800 font-bold py-2 px-4 rounded-full text-sm transition-all duration-300 ease-in-out transform hover:-translate-y-0.5 hover:shadow-md">
                Get started now
              </a>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

const LoginModal: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void;
  onGoogleLogin: () => Promise<void>;
}> = ({ isOpen, onClose, onGoogleLogin }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleClick = async () => {
    setIsLoading(true);
    try {
      await onGoogleLogin();
    } catch (error) {
      console.error("Google login failed", error);
      // Optionally show an error message to the user
      setIsLoading(false);
    }
  };
  
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Email/Password login attempt');
    // Here you would handle actual login logic
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100] transition-opacity duration-300"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md m-4 transform transition-all duration-300 scale-95 opacity-0 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Log in to Buffer</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 disabled:opacity-50" disabled={isLoading}>
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>
        
        <form onSubmit={handleFormSubmit}>
          <fieldset disabled={isLoading} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
              <input type="email" id="email" className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-lime-500 focus:border-lime-500 disabled:bg-gray-100" required />
            </div>
            <div>
              <div className="flex justify-between">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                <a href="#" className="text-sm text-lime-600 hover:underline">Forgot password?</a>
              </div>
              <input type="password" id="password" className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-lime-500 focus:border-lime-500 disabled:bg-gray-100" required />
            </div>
            <button type="submit" className="mt-2 w-full bg-lime-400 hover:bg-lime-500 text-gray-800 font-bold py-3 px-4 rounded-md transition-colors disabled:bg-lime-300 disabled:cursor-not-allowed">
              Log In
            </button>
          </fieldset>
        </form>
        
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">OR</span>
          </div>
        </div>

        <div className="space-y-3">
            <button 
              onClick={handleGoogleClick}
              disabled={isLoading}
              className="w-full flex items-center justify-center py-2.5 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <SpinnerIcon className="h-5 w-5 mr-2" />
              ) : (
                <GoogleIcon className="h-5 w-5 mr-2" />
              )}
              Continue with Google
            </button>
            <button disabled={isLoading} className="w-full flex items-center justify-center py-2.5 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed">
              <AppleIcon className="h-5 w-5 mr-2" />
              Continue with Apple
            </button>
        </div>

        <p className="mt-6 text-center text-sm text-gray-600">
          Don't have an account? <a href="#" className="font-medium text-lime-600 hover:underline">Sign up</a>
        </p>

      </div>
       <style>{`
        @keyframes scaleIn {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-scale-in {
          animation: scaleIn 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

const CreatePostModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  user: User;
}> = ({ isOpen, onClose, user }) => {
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const [postText, setPostText] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isTaggingOpen, setTaggingOpen] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState('');

  // AI Assistant State
  const [isAiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [generatedText, setGeneratedText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  
  const channels = [
    { name: 'Twitter', icon: <TwitterXIcon className="h-6 w-6 text-gray-700" /> },
    { name: 'Facebook', icon: <FacebookIcon className="h-6 w-6 text-blue-600" /> },
    { name: 'Instagram', icon: <InstagramIcon className="h-6 w-6 text-pink-500" /> },
    { name: 'LinkedIn', icon: <LinkedInIcon className="h-6 w-6 text-sky-700" /> },
  ];

  // Reset all state when modal is closed
  useEffect(() => {
    if (!isOpen) {
      setSelectedChannels([]);
      setPostText('');
      setUploadedImage(null);
      setTags([]);
      setCurrentTag('');
      setTaggingOpen(false);
      setAiAssistantOpen(false);
      setAiPrompt('');
      setGeneratedText('');
      setIsGenerating(false);
      setGenerationError(null);
    }
  }, [isOpen]);

  const toggleChannel = (name: string) => {
    setSelectedChannels(prev => 
      prev.includes(name) ? prev.filter(c => c !== name) : [...prev, name]
    );
  };

  const handleAddToQueue = () => {
    console.log('Adding to queue:', { channels: selectedChannels, text: postText, image: !!uploadedImage, tags: tags });
    onClose();
  };
  
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setUploadedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };
  
  const handleTagInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && currentTag.trim()) {
      e.preventDefault();
      if (!tags.includes(currentTag.trim())) {
        setTags([...tags, currentTag.trim()]);
      }
      setCurrentTag('');
    }
  };
  
  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };
  
  const handleGenerateText = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    setGeneratedText('');
    setGenerationError(null);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: aiPrompt,
        });
        setGeneratedText(response.text);
    } catch (error) {
        console.error("AI generation failed:", error);
        setGenerationError("Sorry, I couldn't generate text right now. Please try again.");
    } finally {
        setIsGenerating(false);
    }
  };

  const handleUseGeneratedText = () => {
      setPostText(prevText => prevText ? `${prevText}\n\n${generatedText}` : generatedText);
      setAiAssistantOpen(false);
      setGeneratedText('');
      setAiPrompt('');
  };


  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4 transition-opacity duration-300 animate-fade-in">
      <div 
        className="bg-[#F9F9F7] rounded-2xl shadow-2xl w-full max-w-4xl h-full max-h-[90vh] flex flex-col transform transition-all duration-300 scale-95 opacity-0 animate-scale-in relative"
      >
        <header className="p-4 border-b border-gray-200 flex justify-between items-center flex-shrink-0">
          <h2 className="text-xl font-bold">Create a post</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <CloseIcon className="h-6 w-6" />
          </button>
        </header>

        <main className="flex-grow p-6 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto">
          {/* Left Column: Composer */}
          <div className="flex flex-col gap-4">
            <div>
              <label className="font-semibold text-sm mb-2 block">Channels</label>
              <div className="flex flex-wrap gap-3">
                {channels.map(channel => (
                  <button 
                    key={channel.name} 
                    onClick={() => toggleChannel(channel.name)}
                    className={`p-3 border rounded-lg flex items-center gap-2 transition-all duration-200 ${selectedChannels.includes(channel.name) ? 'ring-2 ring-lime-500 bg-lime-50 border-lime-500' : 'bg-white border-gray-300 hover:border-gray-400'}`}
                  >
                    {channel.icon}
                    <span className="text-sm font-medium">{channel.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-grow flex flex-col">
              <label htmlFor="post-text" className="font-semibold text-sm mb-2 block">Content</label>
              <div className="relative flex-grow">
                <textarea
                  id="post-text"
                  value={postText}
                  onChange={(e) => setPostText(e.target.value)}
                  placeholder="What do you want to share?"
                  className="w-full h-full min-h-[200px] p-4 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
                ></textarea>
                <span className="absolute bottom-3 right-3 text-xs text-gray-400">{postText.length}</span>
              </div>
            </div>

            <div>
              <label className="font-semibold text-sm mb-2 block">Toolbar</label>
              <div className="flex items-center gap-2 border border-gray-300 bg-white rounded-lg p-2">
                <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/png, image/jpeg, image/gif" />
                <button onClick={() => fileInputRef.current?.click()} className="p-2 rounded hover:bg-gray-100 text-gray-500" aria-label="Add image"><ImageIcon className="h-5 w-5" /></button>
                <button onClick={() => setAiAssistantOpen(true)} className="p-2 rounded hover:bg-gray-100 text-gray-500" aria-label="Use AI Assistant"><SparklesIcon className="h-5 w-5" /></button>
                <button className="p-2 rounded hover:bg-gray-100 text-gray-500" aria-label="Add location"><GlobeAltIcon className="h-5 w-5" /></button>
                <button onClick={() => setTaggingOpen(!isTaggingOpen)} className={`p-2 rounded hover:bg-gray-100 text-gray-500 ${isTaggingOpen ? 'bg-gray-100' : ''}`} aria-label="Add tags"><TagIcon className="h-5 w-5" /></button>
              </div>
            </div>
            
            {isTaggingOpen && (
              <div className="p-3 border border-gray-300 bg-white rounded-lg">
                <div className="flex flex-wrap gap-2 mb-2">
                  {tags.map(tag => (
                    <div key={tag} className="flex items-center bg-lime-100 text-lime-800 text-sm font-medium px-2 py-1 rounded-full">
                      <span>{tag}</span>
                      <button onClick={() => removeTag(tag)} className="ml-1.5 text-lime-600 hover:text-lime-800"><CloseIcon className="h-3 w-3" /></button>
                    </div>
                  ))}
                </div>
                <input 
                  type="text"
                  value={currentTag}
                  onChange={(e) => setCurrentTag(e.target.value)}
                  onKeyDown={handleTagInput}
                  placeholder="Add a tag and press Enter..."
                  className="w-full text-sm bg-transparent focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Right Column: Preview */}
          <div className="flex flex-col gap-4">
             <label className="font-semibold text-sm mb-2 block">Preview</label>
             <div className="bg-white border border-gray-200 rounded-lg p-4 flex-grow overflow-y-auto">
                {selectedChannels.length === 0 && postText === '' && !uploadedImage && tags.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-gray-400 text-center">
                        <p>Your post preview will appear here.</p>
                    </div>
                ) : (
                    <div className="flex flex-col">
                        <div className="flex items-center gap-3 mb-3">
                            <img src={user.avatarUrl} alt="User Avatar" className="h-10 w-10 rounded-full" />
                            <div>
                                <p className="font-bold">{user.name}</p>
                                <div className="flex items-center gap-1.5 mt-1">
                                    {channels.filter(c => selectedChannels.includes(c.name)).map(c => (
                                      <div key={c.name} className="text-gray-400">{React.cloneElement(c.icon, {className: "h-4 w-4"})}</div>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <p className="text-gray-800 whitespace-pre-wrap break-words">{postText || (uploadedImage || tags.length > 0 ? '' : "Your content will appear here...")}</p>
                        {uploadedImage && (
                          <div className="mt-3 relative">
                            <img src={uploadedImage} alt="Post preview" className="rounded-lg w-full object-cover" />
                            <button onClick={handleRemoveImage} className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1 hover:bg-black/80 transition-colors" aria-label="Remove image">
                              <CloseIcon className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                        {tags.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {tags.map(tag => <span key={tag} className="text-lime-600">#{tag}</span>)}
                          </div>
                        )}
                    </div>
                )}
             </div>
          </div>
        </main>

        <footer className="p-4 border-t border-gray-200 bg-white/50 flex justify-end items-center gap-3 rounded-b-2xl flex-shrink-0">
          <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            Save as Draft
          </button>
          <div className="relative group">
            <button 
              onClick={handleAddToQueue}
              className="bg-lime-400 hover:bg-lime-500 text-gray-800 font-bold py-2 pl-4 pr-10 rounded-lg transition-colors flex items-center relative"
            >
              Add to Queue
            </button>
            <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none border-l border-lime-600/20 ml-2">
              <ChevronDown className="h-5 w-5 text-gray-800" />
            </div>
            <div className="absolute bottom-full mb-2 right-0 w-48 bg-white rounded-md shadow-lg py-1 z-20 border border-gray-200 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto">
              <button disabled className="w-full text-left block px-4 py-2 text-sm text-gray-400 cursor-not-allowed">Schedule Post</button>
              <button disabled className="w-full text-left block px-4 py-2 text-sm text-gray-400 cursor-not-allowed">Post Now</button>
            </div>
          </div>
        </footer>
        
        {/* AI Assistant Modal */}
        {isAiAssistantOpen && (
            <div className="absolute inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-20 p-4 transition-opacity duration-300 animate-fade-in">
                <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6 transform transition-all duration-300 scale-95 opacity-0 animate-scale-in">
                    <h3 className="text-lg font-bold flex items-center"><SparklesIcon className="h-5 w-5 mr-2 text-purple-500" /> AI Assistant</h3>
                    <p className="text-sm text-gray-500 mt-1">Tell the AI what you want to post about.</p>
                    <textarea
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="e.g., Write a tweet announcing our new summer collection"
                        className="w-full h-24 mt-4 p-3 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-lime-500 disabled:bg-gray-50"
                        disabled={isGenerating}
                    />
                    <div className="flex justify-end gap-3 mt-4">
                        <button onClick={() => setAiAssistantOpen(false)} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50" disabled={isGenerating}>Cancel</button>
                        <button onClick={handleGenerateText} className="px-4 py-2 text-sm font-bold text-gray-800 bg-lime-400 rounded-lg hover:bg-lime-500 flex items-center disabled:bg-lime-300 disabled:cursor-not-allowed" disabled={isGenerating || !aiPrompt.trim()}>
                            {isGenerating && <SpinnerIcon className="h-4 w-4 mr-2" />}
                            Generate
                        </button>
                    </div>
                    {(generatedText || generationError) && !isGenerating && (
                        <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg animate-fade-in">
                            {generationError ? (
                                <p className="text-red-600">{generationError}</p>
                            ) : (
                                <>
                                    <p className="text-gray-800 whitespace-pre-wrap">{generatedText}</p>
                                    <button onClick={handleUseGeneratedText} className="mt-3 w-full bg-gray-800 text-white font-bold py-2 rounded-lg hover:bg-gray-900">
                                        Use this text
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        )}
      </div>
       <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fadeIn 0.2s ease-out forwards;
        }
        @keyframes scaleIn {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-scale-in {
          animation: scaleIn 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};


// --- PAGES & SECTIONS ---

const ToggleSwitch: React.FC<{
  label: string;
  description: string;
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}> = ({ label, description, enabled, onChange }) => (
  <div className="flex items-center justify-between">
    <div>
      <p className="font-medium text-gray-800">{label}</p>
      <p className="text-sm text-gray-500">{description}</p>
    </div>
    <button
      type="button"
      className={`${
        enabled ? 'bg-lime-500' : 'bg-gray-200'
      } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-lime-500 focus:ring-offset-2`}
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
    >
      <span
        aria-hidden="true"
        className={`${
          enabled ? 'translate-x-5' : 'translate-x-0'
        } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
      />
    </button>
  </div>
);


// --- WIDGETS ---
const PublishingQueueWidget: React.FC<{ onViewCalendar: () => void }> = ({ onViewCalendar }) => {
  const publishingQueue = mockQueueData.slice(0, 2);

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200">
      <h2 className="font-bold text-lg flex items-center mb-4"><CalendarIcon className="h-5 w-5 mr-2 text-purple-500" /> Publishing Queue</h2>
      <div className="space-y-4">
        {publishingQueue.map(item => (
          <div key={item.id} className="flex items-start gap-4 p-4 bg-gray-50/80 rounded-xl">
            <div className={`${item.colorClass} h-10 w-10 rounded-lg flex-shrink-0`}></div>
            <div>
              <p className="font-semibold text-sm text-gray-800 leading-snug">{item.text}</p>
              <p className="text-xs text-gray-500 mt-1">Scheduled for {item.schedule.toLocaleString('en-US', { weekday: 'long', hour: 'numeric', minute: 'numeric', hour12: true })} on {item.platforms.join(', ')}</p>
            </div>
          </div>
        ))}
      </div>
      <button onClick={onViewCalendar} className="text-green-700 font-semibold text-sm hover:underline mt-4 inline-block">View full calendar →</button>
    </div>
  );
};

const AnalyticsOverviewWidget: React.FC<{ onViewReport: () => void }> = ({ onViewReport }) => {
  const [timeframe, setTimeframe] = useState<Timeframe>('7d');
  const [data, setData] = useState<AnalyticsData>(mockAnalytics['7d']);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setData(mockAnalytics[timeframe]);
      setIsLoading(false);
    }, 500); // Simulate network delay

    return () => clearTimeout(timer);
  }, [timeframe]);

  const TimeframeButton: React.FC<{ period: Timeframe; label: string }> = ({ period, label }) => (
    <button
      onClick={() => setTimeframe(period)}
      className={`px-3 py-1 text-sm rounded-full transition-colors ${
        timeframe === period
          ? 'bg-gray-800 text-white font-semibold'
          : 'text-gray-500 hover:bg-gray-100'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200">
      <div className="flex justify-between items-center mb-1">
        <h2 className="font-bold text-lg flex items-center"><ChartBarIcon className="h-5 w-5 mr-2 text-sky-500" /> Analytics Overview</h2>
      </div>
      <div className="flex items-center space-x-2 mb-4">
        <TimeframeButton period="7d" label="Last 7 days" />
        <TimeframeButton period="30d" label="Last 30 days" />
        <TimeframeButton period="90d" label="Last 90 days" />
      </div>
      <div className={`space-y-4 transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
        <div>
            <div className="flex justify-between items-baseline">
              <p className="font-medium">Impressions</p>
              <p className="font-bold text-xl">{data.impressions.value}</p>
            </div>
            <p className={`text-sm ${data.impressions.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {data.impressions.change >= 0 ? '+' : ''}{data.impressions.change}%
            </p>
        </div>
        <div>
            <div className="flex justify-between items-baseline">
              <p className="font-medium">Engagement Rate</p>
              <p className="font-bold text-xl">{data.engagementRate.value}</p>
            </div>
            <p className={`text-sm ${data.engagementRate.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {data.engagementRate.change >= 0 ? '+' : ''}{data.engagementRate.change}%
            </p>
        </div>
        <div>
            <div className="flex justify-between items-baseline">
              <p className="font-medium">Follower Growth</p>
              <p className="font-bold text-xl">
                {data.followerGrowth.value >= 0 ? '+' : ''}
                {data.followerGrowth.value.toLocaleString()}
              </p>
            </div>
        </div>
      </div>
       <button onClick={onViewReport} className="mt-4 inline-block text-lime-600 font-semibold text-sm hover:underline">View detailed report →</button>
    </div>
  );
};

// --- ANALYTICS DATA ---
type PostPerformance = {
  id: number;
  text: string;
  impressions: number;
  engagement: string;
  clicks: number;
};

type AnalyticsData = {
  impressions: { value: string; change: number; history: number[] };
  engagementRate: { value: string; change: number };
  followerGrowth: { value: number };
  clicks: { value: string; change: number };
  reach: { value: string; change: number };
  profileVisits: { value: string; change: number };
  topPosts: PostPerformance[];
};

type Timeframe = '7d' | '30d' | '90d';

const mockAnalytics: Record<Timeframe, AnalyticsData> = {
  '7d': {
    impressions: { value: '24.5k', change: 12.5, history: [18, 22, 25, 23, 28, 32, 35] },
    engagementRate: { value: '3.4%', change: -0.2 },
    followerGrowth: { value: 182 },
    clicks: { value: '1.2k', change: 15.1 },
    reach: { value: '18.1k', change: 9.8 },
    profileVisits: { value: '852', change: 22.3 },
    topPosts: [
      { id: 1, text: 'A look behind the scenes...', impressions: 5200, engagement: '5.1%', clicks: 210 },
      { id: 2, text: 'Exciting news coming next week!', impressions: 4800, engagement: '4.8%', clicks: 180 },
      { id: 3, text: 'Friday vibes! What are your plans?', impressions: 3500, engagement: '6.2%', clicks: 155 },
    ],
  },
  '30d': {
    impressions: { value: '112.1k', change: 8.1, history: [25, 28, 26, 30, 32, 35, 33, 38, 40, 37, 42, 45] },
    engagementRate: { value: '3.1%', change: -1.5 },
    followerGrowth: { value: 750 },
    clicks: { value: '5.8k', change: 10.2 },
    reach: { value: '95.3k', change: 6.5 },
    profileVisits: { value: '3.4k', change: 18.1 },
    topPosts: [
      { id: 4, text: 'Our monthly newsletter is out!', impressions: 8900, engagement: '4.5%', clicks: 450 },
      { id: 1, text: 'A look behind the scenes...', impressions: 8200, engagement: '4.9%', clicks: 410 },
      { id: 5, text: 'New blog post: 5 tips for productivity', impressions: 7600, engagement: '5.5%', clicks: 380 },
    ],
  },
  '90d': {
    impressions: { value: '340.7k', change: 5.6, history: [30, 32, 35, 33, 38, 40, 37, 42, 45, 48, 50, 55, 52, 58, 60] },
    engagementRate: { value: '3.3%', change: 0.8 },
    followerGrowth: { value: 2100 },
    clicks: { value: '15.2k', change: 7.8 },
    reach: { value: '280.1k', change: 4.2 },
    profileVisits: { value: '9.8k', change: 15.5 },
    topPosts: [
      { id: 6, text: 'Q3 roundup: what we achieved', impressions: 12500, engagement: '4.2%', clicks: 650 },
      { id: 4, text: 'Our monthly newsletter is out!', impressions: 11800, engagement: '4.6%', clicks: 610 },
      { id: 7, text: 'Team spotlight: Meet our designer', impressions: 10500, engagement: '5.1%', clicks: 550 },
    ],
  },
};

const HomePage: React.FC = () => (
  <>
    <main>
      <HeroSection />
      <StatsBar />
      <FeatureSections id="features" />
      <SocialProof id="channels" />
      <CoverageSection />
      <AboutUsSection />
      <OpenCompanySection />
      <ResourcesSection id="blog" />
      <CtaSection id="pricing" />
    </main>
    <Footer />
  </>
);

const DashboardPage: React.FC<{ user: User; onCreatePost: () => void; setPage: (page: string) => void; }> = ({ user, onCreatePost, setPage }) => {
  return (
    <div className="container mx-auto px-6 py-8">
      <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {user.name.split(' ')[0]}!</h1>
          <p className="text-gray-600">Here's what's happening with your social channels today.</p>
        </div>
        <button 
          onClick={onCreatePost}
          className="bg-lime-400 hover:bg-lime-500 text-gray-800 font-bold py-3 px-6 rounded-full flex items-center justify-center whitespace-nowrap transition-all duration-300 ease-in-out transform hover:-translate-y-1 hover:shadow-lg">
          <PlusIcon className="h-5 w-5 mr-2" />
          Create Post
        </button>
      </header>
      
      <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-8">
          <PublishingQueueWidget onViewCalendar={() => setPage('calendar')} />

          <div className="bg-white p-6 rounded-2xl border border-gray-200">
            <h2 className="font-bold text-lg flex items-center"><ChatBubbleIcon className="h-5 w-5 mr-2 text-rose-500" /> Engagement</h2>
             <div className="mt-4 space-y-3 max-h-64 overflow-y-auto">
                {/* Placeholder for engagement items */}
                <div className="p-3 border-b border-gray-100">
                  <p className="text-sm"><strong className="font-semibold">Jane Doe</strong> commented on your Instagram post: "This looks amazing! Can't wait to try it."</p>
                  <p className="text-xs text-gray-400 mt-1">2 hours ago</p>
                </div>
                 <div className="p-3 border-b border-gray-100">
                  <p className="text-sm"><strong className="font-semibold">John Smith</strong> mentioned you on Twitter: "Big thanks to @buffer for making our social media management a breeze!"</p>
                  <p className="text-xs text-gray-400 mt-1">5 hours ago</p>
                </div>
                 <div className="p-3">
                  <p className="text-sm"><strong className="font-semibold">Emily White</strong> replied to your Facebook post: "When will this be available in Canada?"</p>
                  <p className="text-xs text-gray-400 mt-1">Yesterday</p>
                </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          <AnalyticsOverviewWidget onViewReport={() => setPage('analytics')} />
        </div>
      </main>
    </div>
  );
};

const AnalyticsPage: React.FC<{ user: User }> = ({ user }) => {
  const [timeframe, setTimeframe] = useState<Timeframe>('7d');
  const [data, setData] = useState<AnalyticsData>(mockAnalytics['7d']);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setData(mockAnalytics[timeframe]);
      setIsLoading(false);
    }, 500); // Simulate network delay

    return () => clearTimeout(timer);
  }, [timeframe]);

  const TimeframeButton: React.FC<{ period: Timeframe; label: string }> = ({ period, label }) => (
    <button
      onClick={() => setTimeframe(period)}
      className={`px-4 py-2 text-sm rounded-lg transition-colors ${
        timeframe === period
          ? 'bg-gray-800 text-white font-semibold'
          : 'text-gray-600 bg-white border border-gray-300 hover:bg-gray-100'
      }`}
    >
      {label}
    </button>
  );

  const MetricCard: React.FC<{ title: string; value: string; change?: number; icon: React.ReactNode }> = ({ title, value, change, icon }) => (
    <div className="bg-white p-6 rounded-2xl border border-gray-200">
      <div className="flex items-center text-gray-500 mb-2">
        {icon}
        <span className="ml-2 font-medium">{title}</span>
      </div>
      <p className="text-3xl font-bold">{value}</p>
      {change !== undefined ? (
          <p className={`text-sm mt-1 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            <span className="font-semibold">{change >= 0 ? '↑' : '↓'} {Math.abs(change)}%</span> vs. previous period
          </p>
      ) : <div className="h-5 mt-1"></div>}
    </div>
  );

  const LineChart: React.FC<{ data: number[]; className?: string }> = ({ data, className }) => {
      // Simple SVG line chart placeholder
      const width = 500;
      const height = 200;
      const padding = 20;
      const dataMax = Math.max(...data) * 1.1; // Add some headroom
      const dataMin = 0;
      const dataPoints = data.map((d, i) => `${(i / (data.length - 1)) * (width - 2 * padding) + padding},${height - padding - ((d - dataMin) / (dataMax - dataMin)) * (height - 2 * padding)}`).join(' ');

      return (
          <svg viewBox={`0 0 ${width} ${height}`} className={className} role="img" aria-label={`Line chart showing data over time`}>
              <polyline
                  fill="none"
                  stroke="#84cc16"
                  strokeWidth="3"
                  points={dataPoints}
                  strokeLinecap="round"
                  strokeLinejoin="round"
              />
              {data.map((d, i) => {
                  const cx = (i / (data.length - 1)) * (width - 2 * padding) + padding;
                  const cy = height - padding - ((d - dataMin) / (dataMax - dataMin)) * (height - 2 * padding);
                  return (
                    <g key={i}>
                      <title>{`Value: ${d}k`}</title>
                      <circle
                          cx={cx}
                          cy={cy}
                          r="4"
                          fill="#84cc16"
                          className="opacity-50 hover:opacity-100 transition-opacity"
                      />
                    </g>
                  )
              })}
          </svg>
      );
  };

  return (
    <div className="container mx-auto px-6 py-8">
      <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Detailed Analytics</h1>
          <p className="text-gray-600">Deep dive into your social media performance.</p>
        </div>
        <div className="flex items-center gap-2">
            <TimeframeButton period="7d" label="Last 7 days" />
            <TimeframeButton period="30d" label="Last 30 days" />
            <TimeframeButton period="90d" label="Last 90 days" />
        </div>
      </header>

      <main className={`space-y-8 transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <MetricCard title="Impressions" value={data.impressions.value} change={data.impressions.change} icon={<ChartBarIcon className="h-5 w-5" />} />
          <MetricCard title="Engagement Rate" value={data.engagementRate.value} change={data.engagementRate.change} icon={<SparklesIcon className="h-5 w-5" />} />
          <MetricCard title="Follower Growth" value={data.followerGrowth.value >= 0 ? `+${data.followerGrowth.value.toLocaleString()}` : data.followerGrowth.value.toLocaleString()} icon={<UsersIcon className="h-5 w-5" />} />
          <MetricCard title="Link Clicks" value={data.clicks.value} change={data.clicks.change} icon={<CursorClickIcon className="h-5 w-5" />} />
          <MetricCard title="Reach" value={data.reach.value} change={data.reach.change} icon={<GlobeAltIcon className="h-5 w-5" />} />
          <MetricCard title="Profile Visits" value={data.profileVisits.value} change={data.profileVisits.change} icon={<BufferLogo className="h-5 w-5" />} />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 gap-8">
            <div className="bg-white p-6 rounded-2xl border border-gray-200">
                <h3 className="font-bold text-lg mb-4">Impressions Over Time</h3>
                <LineChart data={data.impressions.history} className="w-full h-auto" />
            </div>
        </div>
        
        {/* Top Posts Table */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200">
            <h3 className="font-bold text-lg mb-4">Top Performing Posts</h3>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-gray-200 text-sm text-gray-500">
                            <th className="p-3 font-semibold">Post</th>
                            <th className="p-3 font-semibold text-right">Impressions</th>
                            <th className="p-3 font-semibold text-right">Engagement</th>
                            <th className="p-3 font-semibold text-right">Clicks</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.topPosts.map(post => (
                            <tr key={post.id} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="p-3 max-w-sm">
                                    <p className="truncate text-sm font-medium text-gray-800" title={post.text}>{post.text}</p>
                                </td>
                                <td className="p-3 text-right font-medium">{post.impressions.toLocaleString()}</td>
                                <td className="p-3 text-right font-medium">{post.engagement}</td>
                                <td className="p-3 text-right font-medium">{post.clicks}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      </main>
    </div>
  );
};

const CalendarPage: React.FC<{
  user: User;
  onCreatePost: () => void;
  queueItems: QueueItem[];
}> = ({ user, onCreatePost, queueItems }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();
  
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  
  const startDate = new Date(firstDayOfMonth);
  startDate.setDate(startDate.getDate() - startDate.getDay());

  const calendarDays: Date[] = [];
  let day = new Date(startDate);
  // a calendar view shows 6 weeks, which is 42 days
  for (let i=0; i < 42; i++) {
    calendarDays.push(new Date(day));
    day.setDate(day.getDate() + 1);
  }
  
  const isSameDay = (d1: Date, d2: Date) => 
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };
  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };
  const handleToday = () => {
    setCurrentDate(new Date());
  };

  return (
    <div className="container mx-auto px-6 py-8">
      <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Publishing Calendar</h1>
          <p className="text-gray-600">Plan and visualize your content schedule.</p>
        </div>
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
                <button onClick={handlePrevMonth} className="p-2 rounded-md hover:bg-gray-100" aria-label="Previous month"><ChevronDown className="h-5 w-5 rotate-90"/></button>
                <h2 className="text-xl font-semibold w-32 text-center">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
                <button onClick={handleNextMonth} className="p-2 rounded-md hover:bg-gray-100" aria-label="Next month"><ChevronDown className="h-5 w-5 -rotate-90"/></button>
            </div>
            <button onClick={handleToday} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                Today
            </button>
            <button 
                onClick={onCreatePost}
                className="bg-lime-400 hover:bg-lime-500 text-gray-800 font-bold py-3 px-6 rounded-full flex items-center justify-center whitespace-nowrap transition-all duration-300 ease-in-out transform hover:-translate-y-1 hover:shadow-lg">
                <PlusIcon className="h-5 w-5 mr-2" />
                Create Post
            </button>
        </div>
      </header>

      <main className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="grid grid-cols-7">
            {daysOfWeek.map(day => (
                <div key={day} className="text-center font-semibold text-sm text-gray-500 py-3 border-b border-gray-200">{day}</div>
            ))}
        </div>
        <div className="grid grid-cols-7 grid-rows-6">
            {calendarDays.map((date, index) => {
                const isCurrentMonth = date.getMonth() === month;
                const isToday = isSameDay(date, new Date());
                const itemsForDay = queueItems.filter(item => isSameDay(item.schedule, date));

                return (
                    <div key={index} className={`relative border-r border-b border-gray-200 h-36 p-2 flex flex-col ${isCurrentMonth ? 'bg-white' : 'bg-gray-50/70'}`}>
                        <span className={`text-sm font-medium ${isToday ? 'bg-lime-400 text-gray-800 rounded-full h-6 w-6 flex items-center justify-center' : (isCurrentMonth ? 'text-gray-800' : 'text-gray-400')}`}>
                            {date.getDate()}
                        </span>
                        <div className="mt-1 space-y-1 overflow-y-auto pr-1">
                            {itemsForDay.map(item => (
                                <div key={item.id} className={`${item.colorClass} p-1.5 rounded`}>
                                    <p className="text-xs font-semibold text-gray-700 truncate leading-tight" title={item.text}>{item.text}</p>
                                    <p className="text-[10px] text-gray-500">{item.schedule.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )
            })}
        </div>
      </main>
    </div>
  );
};

const SettingsPage: React.FC<{ user: User }> = ({ user }) => {
  const [profile, setProfile] = useState({ name: user.name, email: user.email });
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: ''});
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    summary: true,
  });
  const [theme, setTheme] = useState('system');

  const handleProfileUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Updating profile:', profile);
    // Here you would call an API
    alert('Profile updated! (check console)');
  };
  
  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if(passwords.new !== passwords.confirm) {
      alert("New passwords don't match!");
      return;
    }
    console.log('Changing password...');
    // Here you would call an API
    alert('Password changed! (check console)');
    setPasswords({ current: '', new: '', confirm: '' });
  };
  
  const handleNotificationsSave = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Saving notification preferences:', notifications);
    // Here you would call an API
    alert('Notification preferences saved! (check console)');
  };
  
  const handleThemeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTheme(e.target.value);
    console.log('Theme changed to:', e.target.value);
    // Logic to apply theme would go here
  };
  
  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
        console.log('Deleting account...');
        // Here you would call an API and then log the user out
        alert('Account deleted.');
    }
  };

  return (
    <div className="container mx-auto px-6 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-gray-600">Manage your account settings and preferences.</p>
      </header>

      <main className="max-w-4xl mx-auto space-y-10">
        {/* Profile Settings */}
        <section className="bg-white p-6 rounded-2xl border border-gray-200">
          <h2 className="font-bold text-lg flex items-center mb-4"><UserCircleIcon className="h-5 w-5 mr-2 text-gray-500" /> Profile Information</h2>
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div className="flex items-center gap-4">
              <img src={user.avatarUrl} alt="User Avatar" className="h-16 w-16 rounded-full" />
              <button type="button" className="text-sm font-semibold text-lime-600 hover:underline">Change avatar</button>
            </div>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
              <input type="text" id="name" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-lime-500 focus:border-lime-500 bg-white" />
            </div>
            <div>
              <label htmlFor="email-settings" className="block text-sm font-medium text-gray-700">Email Address</label>
              <input type="email" id="email-settings" value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-lime-500 focus:border-lime-500 bg-white" />
            </div>
            <div className="text-right">
              <button type="submit" className="bg-lime-400 hover:bg-lime-500 text-gray-800 font-bold py-2 px-4 rounded-lg transition-colors">Update Profile</button>
            </div>
          </form>
        </section>

        {/* Password Settings */}
        <section className="bg-white p-6 rounded-2xl border border-gray-200">
          <h2 className="font-bold text-lg flex items-center mb-4"><LockClosedIcon className="h-5 w-5 mr-2 text-gray-500" /> Change Password</h2>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label htmlFor="current-password" className="block text-sm font-medium text-gray-700">Current Password</label>
              <input type="password" id="current-password" value={passwords.current} onChange={e => setPasswords({...passwords, current: e.target.value})} className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-lime-500 focus:border-lime-500 bg-white" required />
            </div>
            <div>
              <label htmlFor="new-password" className="block text-sm font-medium text-gray-700">New Password</label>
              <input type="password" id="new-password" value={passwords.new} onChange={e => setPasswords({...passwords, new: e.target.value})} className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-lime-500 focus:border-lime-500 bg-white" required />
            </div>
            <div>
              <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700">Confirm New Password</label>
              <input type="password" id="confirm-password" value={passwords.confirm} onChange={e => setPasswords({...passwords, confirm: e.target.value})} className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-lime-500 focus:border-lime-500 bg-white" required />
            </div>
             <div className="text-right">
              <button type="submit" className="bg-gray-800 hover:bg-gray-900 text-white font-bold py-2 px-4 rounded-lg transition-colors">Change Password</button>
            </div>
          </form>
        </section>
        
        {/* Notifications Settings */}
        <section className="bg-white p-6 rounded-2xl border border-gray-200">
          <h2 className="font-bold text-lg flex items-center mb-4"><BellIcon className="h-5 w-5 mr-2 text-gray-500" /> Notifications</h2>
          <form onSubmit={handleNotificationsSave} className="space-y-4">
            <ToggleSwitch
              label="Email Notifications"
              description="Get emails for important updates, comments, and mentions."
              enabled={notifications.email}
              onChange={(enabled) => setNotifications({ ...notifications, email: enabled })}
            />
             <ToggleSwitch
              label="Push Notifications"
              description="Receive push notifications for post reminders and engagement alerts."
              enabled={notifications.push}
              onChange={(enabled) => setNotifications({ ...notifications, push: enabled })}
            />
             <ToggleSwitch
              label="Weekly Summary"
              description="Receive a weekly digest of your social media performance."
              enabled={notifications.summary}
              onChange={(enabled) => setNotifications({ ...notifications, summary: enabled })}
            />
            <div className="text-right pt-2">
              <button type="submit" className="bg-lime-400 hover:bg-lime-500 text-gray-800 font-bold py-2 px-4 rounded-lg transition-colors">Save Preferences</button>
            </div>
          </form>
        </section>

        {/* Appearance Settings */}
        <section className="bg-white p-6 rounded-2xl border border-gray-200">
          <h2 className="font-bold text-lg flex items-center mb-4"><SunIcon className="h-5 w-5 mr-2 text-gray-500" /> Appearance</h2>
          <p className="text-sm text-gray-600 mb-4">Choose how Buffer looks on your device.</p>
          <fieldset>
            <legend className="sr-only">Theme</legend>
            <div className="flex flex-col sm:flex-row gap-4">
              <label className={`flex-1 flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-colors ${theme === 'light' ? 'bg-lime-50 border-lime-500 ring-2 ring-lime-500' : 'hover:bg-gray-50'}`}>
                <input type="radio" name="theme" value="light" checked={theme === 'light'} onChange={handleThemeChange} className="focus:ring-lime-500 h-4 w-4 text-lime-600 border-gray-300" />
                <div>
                  <SunIcon className="h-6 w-6 mb-1"/>
                  <span className="font-semibold">Light</span>
                </div>
              </label>
              <label className={`flex-1 flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-colors ${theme === 'dark' ? 'bg-lime-50 border-lime-500 ring-2 ring-lime-500' : 'hover:bg-gray-50'}`}>
                <input type="radio" name="theme" value="dark" checked={theme === 'dark'} onChange={handleThemeChange} className="focus:ring-lime-500 h-4 w-4 text-lime-600 border-gray-300" />
                <div>
                  <MoonIcon className="h-6 w-6 mb-1"/>
                  <span className="font-semibold">Dark</span>
                </div>
              </label>
              <label className={`flex-1 flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-colors ${theme === 'system' ? 'bg-lime-50 border-lime-500 ring-2 ring-lime-500' : 'hover:bg-gray-50'}`}>
                <input type="radio" name="theme" value="system" checked={theme === 'system'} onChange={handleThemeChange} className="focus:ring-lime-500 h-4 w-4 text-lime-600 border-gray-300" />
                <div>
                  <BufferLogo className="h-6 w-6 mb-1"/>
                  <span className="font-semibold">System</span>
                </div>
              </label>
            </div>
          </fieldset>
        </section>
        
        {/* Danger Zone */}
        <section className="bg-white p-6 rounded-2xl border-2 border-red-300">
          <h2 className="font-bold text-lg flex items-center mb-2 text-red-700"><ExclamationTriangleIcon className="h-5 w-5 mr-2" /> Danger Zone</h2>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="font-semibold">Delete your account</h3>
              <p className="text-sm text-gray-600">Permanently remove your account and all of your content. This action is not reversible.</p>
            </div>
            <button onClick={handleDeleteAccount} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors whitespace-nowrap">Delete Account</button>
          </div>
        </section>
      </main>
    </div>
  );
};


const HeroSection: React.FC = () => {
  return (
    <section className="pt-20 pb-16 text-center relative overflow-hidden">
      <div className="container mx-auto px-6">
        <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold leading-tight">
          Your content, <br /> everywhere
        </h1>
        <p className="text-lg md:text-xl text-gray-600 mt-4 max-w-2xl mx-auto">
          Plan, create, and share content with Buffer, the most flexible social media toolkit.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4 max-w-lg mx-auto">
          <input 
            type="email" 
            placeholder="Enter your email..." 
            className="w-full px-5 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-lime-400"
          />
          <button className="w-full sm:w-auto bg-lime-400 hover:bg-lime-500 text-gray-800 font-bold py-3 px-6 rounded-full flex items-center justify-center whitespace-nowrap transition-all duration-300 ease-in-out transform hover:-translate-y-1 hover:shadow-lg">
            Get started now <ArrowRight className="h-5 w-5 ml-2" />
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-3">By entering your email, you agree to receive emails from Buffer.</p>
      </div>
       {/* Decorative UI elements */}
       <div className="hidden md:block absolute top-1/4 left-0 transform -translate-x-1/4 opacity-50 lg:opacity-100">
          <img src="https://picsum.photos/id/10/300/200" className="rounded-lg shadow-xl w-auto h-48 animate-float" alt="UI element 1" />
       </div>
       <div className="hidden md:block absolute top-10 right-0 transform translate-x-1/4 opacity-50 lg:opacity-100">
          <img src="https://picsum.photos/id/20/250/350" className="rounded-lg shadow-xl w-auto h-64 animate-float-delay" alt="UI element 2" />
       </div>
       <style>{`
        @keyframes myAnimation {
          from {
            transform: translateY(0px);
          }
          to {
            transform: translateY(-20px);
          }
        }
        .animate-float, .animate-float-delay {
          animation-name: myAnimation;
          animation-duration: 3s;
          animation-fill-mode: forwards;
        }
      `}</style>
    </section>
  );
};

const StatsBar: React.FC = () => {
  return (
    <section className="container mx-auto px-6 pb-16">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
        <Animated>
          <div className="bg-white p-6 rounded-2xl border border-gray-200">
            <p className="text-3xl sm:text-4xl font-bold">173,068</p>
            <p className="text-sm text-gray-500 uppercase tracking-wider mt-1">Active Users</p>
          </div>
        </Animated>
        <Animated>
          <div className="bg-white p-6 rounded-2xl border border-gray-200">
            <p className="text-3xl sm:text-4xl font-bold">7,858,881</p>
            <p className="text-sm text-gray-500 uppercase tracking-wider mt-1">Posts Published Last Month</p>
          </div>
        </Animated>
        <Animated>
          <div className="bg-white p-6 rounded-2xl border border-gray-200">
            <p className="text-3xl sm:text-4xl font-bold">11</p>
            <p className="text-sm text-gray-500 uppercase tracking-wider mt-1">Social Platforms Supported</p>
          </div>
        </Animated>
      </div>
    </section>
  );
};


interface FeatureCardProps {
    id?: string;
    bgColor: string;
    category: string;
    title: string;
    description: string;
    features: string[];
    imageUrl: string;
    imagePosition: 'left' | 'right';
}

const FeatureCard: React.FC<FeatureCardProps> = ({ id, bgColor, category, title, description, features, imageUrl, imagePosition }) => {
    const imageOrder = imagePosition === 'left' ? 'order-1' : 'order-1 lg:order-2';
    const textOrder = imagePosition === 'left' ? 'order-2' : 'order-1';
    
    return (
      <Animated id={id}>
        <div className={`${bgColor} rounded-3xl p-8 md:p-12`}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div className={textOrder}>
                    <p className="font-bold uppercase tracking-wider text-sm">{category}</p>
                    <h2 className="text-3xl md:text-4xl font-bold mt-2">{title}</h2>
                    <p className="mt-4 text-lg text-gray-700">{description}</p>
                    {features && features.length > 0 && (
                        <ul className="mt-6 space-y-3">
                            {features.map((feature, index) => (
                                <li key={index} className="flex items-start">
                                    <Check className="h-6 w-6 mr-3 text-gray-700 flex-shrink-0" />
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                    <button className="mt-8 bg-gray-800 hover:bg-gray-900 text-white font-bold py-3 px-6 rounded-full flex items-center transition-all duration-300 ease-in-out transform hover:-translate-y-1">
                        Learn more <ArrowRight className="h-5 w-5 ml-2" />
                    </button>
                </div>
                <div className={imageOrder}>
                    <img src={imageUrl} alt={title} className="rounded-xl shadow-lg w-full" />
                </div>
            </div>
        </div>
      </Animated>
    );
};

const FeatureSections: React.FC<{ id?: string }> = ({ id }) => {
    return (
        <section id={id} className="container mx-auto px-6 py-16 space-y-8">
            <FeatureCard
                id="publishing"
                bgColor="bg-purple-200/50"
                category="Publish"
                title="The most complete set of publishing integrations, ever"
                description="Schedule your content to the most popular platforms including Facebook, Instagram, TikTok, LinkedIn, Threads, Bluesky, YouTube Shorts, Pinterest, Google Business, Mastodon and X."
                features={[
                    "Auto-publish your content or get a notification when it's time to post",
                    "Magically customize and repurpose your post for each platform",
                    "See everything you have scheduled in a calendar or queue view"
                ]}
                imageUrl="https://picsum.photos/id/101/600/500"
                imagePosition="right"
            />
            <FeatureCard
                id="analytics"
                bgColor="bg-sky-200/50"
                category="Analyze"
                title="Answers, not just analytics"
                description="Whether it's basic analytics or in-depth reporting, Buffer will help you learn what works and how to improve."
                features={[
                    "See the best times, formats and frequencies to post",
                    "Get demographic data about your audience",
                    "Tag and recycle your best-performing content"
                ]}
                imageUrl="https://picsum.photos/id/106/600/500"
                imagePosition="left"
            />
            <FeatureCard
                id="engagement"
                bgColor="bg-lime-200/50"
                category="Engage"
                title="Reply to comments in a flash"
                description="Engage with your audience on Facebook and Instagram at 10x speed. Buffer will help you triage and respond to comments from one simple dashboard."
                features={[]}
                imageUrl="https://picsum.photos/id/104/600/500"
                imagePosition="right"
            />
             <FeatureCard
                id="start-page"
                bgColor="bg-teal-200/50"
                category="Start Page"
                title="Create a beautiful, powerful link in bio"
                description="Build a mobile-friendly landing page for your most important links. It's free, customizable, and easy to set up, helping you drive traffic from your social profiles."
                features={[
                    "Add unlimited links to your page",
                    "Customize colors, layout, and branding",
                    "Track clicks and views to see what's working"
                ]}
                imageUrl="https://picsum.photos/id/111/600/500"
                imagePosition="left"
            />
            <FeatureCard
                id="ai-assistant"
                bgColor="bg-indigo-200/50"
                category="AI Assistant"
                title="Never run out of content ideas again"
                description="Let Buffer's AI Assistant help you brainstorm, write, and repurpose content in seconds. Overcome writer's block and create high-quality posts effortlessly."
                features={[
                    "Generate dozens of post ideas from a simple prompt",
                    "Rewrite and rephrase your existing content for any tone",
                    "Magically translate your posts into different languages"
                ]}
                imageUrl="https://picsum.photos/id/112/600/500"
                imagePosition="right"
            />
            <FeatureCard
                bgColor="bg-rose-200/50"
                category="Create"
                title="Turn any idea into the perfect post"
                description="Whether you're flying solo or working with a team, Buffer has all the features to help you create, organize, and repurpose your content for any channel. There's also an AI Assistant if you need it."
                features={[
                    "Import content from Canva, Dropbox, Google and more",
                    "Visually organize your ideas into groups or themes",
                    "Add a beautiful link in bio page to your profiles"
                ]}
                imageUrl="https://picsum.photos/id/102/600/500"
                imagePosition="left"
            />
             <FeatureCard
                bgColor="bg-amber-200/50"
                category="Collaborate"
                title="Great content, created together"
                description="Collaborate seamlessly with your team. Invite unlimited collaborators, assign roles and permissions, and keep everyone aligned with saved drafts and notes."
                features={[]}
                imageUrl="https://picsum.photos/id/103/600/500"
                imagePosition="right"
            />
        </section>
    );
};

const SocialProof: React.FC<{ id?: string }> = ({ id }) => {
    const icons = [
      <ButterflyIcon />, <FacebookIcon />, <GoogleMyBusinessIcon />, <InstagramIcon />, <LinkedInIcon />,
      <MastodonIcon />, <PinterestIcon />, <ShopifyIcon />, <ThreadsIcon />, <TikTokIcon />, 
      <TwitterXIcon />, <YouTubeIcon />
    ];

    return (
      <section id={id} className="container mx-auto px-6 py-12">
        <Animated>
          <div className="bg-white rounded-2xl border border-gray-200 px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <p className="font-semibold text-center md:text-left">Connect your favorite accounts</p>
            <div className="flex flex-wrap justify-center items-center gap-4">
              {icons.map((icon, index) => (
                <div key={index} className="p-2 border border-gray-200 rounded-md bg-gray-50">
                  {React.cloneElement(icon, { className: "h-6 w-6 text-gray-600" })}
                </div>
              ))}
            </div>
          </div>
        </Animated>
      </section>
    );
};

const CoverageSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Creators');
  
  const TABS = {
    'Creators': {
      title: "Grow from zero → one → one million.",
      description: "Whether you're just getting started on your creator journey or scaling your audience to new heights, Buffer will get your content in front of more people.",
      points: [
        "Save all your ideas as inspiration strikes",
        "Learn exactly what content work best and why",
        "Create once, crosspost everywhere"
      ],
      community: {
          count: "23,000+",
          label: "creators in our community"
      }
    },
    'Small Business': {
      title: "Be where your customers are.",
      description: "Small businesses are the heart of Buffer. We've been one for 12 years and we want to help you succeed on social media without the guesswork.",
       points: [
        "Save time with automated publishing",
        "Engage with your audience from one place",
        "Get insights to grow your business"
      ],
      community: {
          count: "140,000+",
          label: "small businesses using Buffer"
      }
    },
    'Agency': {
      title: "Deliver results for your clients.",
      description: "Provide a seamless client experience with custom access, draft creation, and an easy-to-understand approval process.",
      points: [
        "Manage multiple clients with ease",
        "Collaborate with your team and clients",
        "Create beautiful, shareable reports"
      ],
      community: {
          count: "10,000+",
          label: "agencies trusting Buffer"
      }
    }
  };

  const activeTabData = TABS[activeTab as keyof typeof TABS];

  return (
    <section className="bg-white">
      <div className="container mx-auto px-6 py-20">
        <Animated>
          <h2 className="text-4xl md:text-5xl font-bold text-center">We've got you covered</h2>
        </Animated>
        <div className="mt-8 flex flex-wrap justify-center border-b border-gray-200">
          {Object.keys(TABS).map(tabName => (
            <button 
              key={tabName} 
              onClick={() => setActiveTab(tabName)}
              className={`py-4 px-6 font-semibold text-lg focus:outline-none transition-colors duration-300 ${activeTab === tabName ? 'text-gray-800 border-b-2 border-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {tabName}
            </button>
          ))}
        </div>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <Animated>
            <div>
              <h3 className="text-3xl font-bold">{activeTabData.title}</h3>
              <p className="mt-4 text-lg text-gray-600">{activeTabData.description}</p>
              <ul className="mt-6 space-y-3">
                {activeTabData.points.map((point, i) => (
                  <li key={i} className="flex items-start">
                    <Check className="h-6 w-6 mr-3 text-lime-500 flex-shrink-0 mt-1" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 bg-lime-100/50 p-6 rounded-xl border border-lime-200">
                  <p className="text-3xl font-bold text-lime-800">{activeTabData.community.count}</p>
                  <p className="text-gray-600">{activeTabData.community.label}</p>
              </div>
            </div>
          </Animated>
          <Animated>
            <img src={`https://picsum.photos/seed/${activeTab}/600/500`} alt={activeTab} className="rounded-xl shadow-lg w-full" />
          </Animated>
        </div>
      </div>
    </section>
  );
};

const AboutUsSection: React.FC = () => (
    <section className="container mx-auto px-6 py-20">
      <Animated className="text-center max-w-3xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold">We're more than a social media tool</h2>
          <p className="mt-4 text-lg text-gray-600">We're a fully remote team of 80+ people living in 20+ countries. We're committed to building a better way to work, and we're backed by a community of customers that we love.</p>
          <button className="mt-8 bg-white hover:bg-gray-100 text-gray-800 font-bold py-3 px-6 rounded-full flex items-center justify-center mx-auto border border-gray-300 transition-all duration-300 ease-in-out transform hover:-translate-y-1 hover:shadow-md">
              Learn more about us <ArrowRight className="h-5 w-5 ml-2" />
          </button>
      </Animated>
      <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <Animated><img src="https://picsum.photos/id/43/400/400" alt="Team member 1" className="rounded-2xl aspect-square object-cover w-full" /></Animated>
          <Animated><img src="https://picsum.photos/id/44/400/400" alt="Team member 2" className="rounded-2xl aspect-square object-cover w-full" /></Animated>
          <Animated><img src="https://picsum.photos/id/45/400/400" alt="Team member 3" className="rounded-2xl aspect-square object-cover w-full" /></Animated>
          <Animated><img src="https://picsum.photos/id/46/400/400" alt="Team member 4" className="rounded-2xl aspect-square object-cover w-full" /></Animated>
      </div>
    </section>
);

const OpenCompanySection: React.FC = () => (
    <section className="bg-white">
        <div className="container mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <Animated>
                <img src="https://picsum.photos/id/50/600/500" alt="Open Company" className="rounded-2xl shadow-lg w-full" />
            </Animated>
            <Animated>
                <h2 className="text-4xl font-bold">We're an open company</h2>
                <p className="mt-4 text-lg text-gray-600">We believe that transparency is the best way to build trust. That's why we share our revenue, salaries, and more.</p>
                <div className="mt-6 grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-3xl font-bold">$16.7M</p>
                        <p className="text-gray-500">Annual Revenue</p>
                    </div>
                    <div>
                        <p className="text-3xl font-bold">$105k</p>
                        <p className="text-gray-500">Average Salary</p>
                    </div>
                </div>
                <button className="mt-8 bg-gray-800 hover:bg-gray-900 text-white font-bold py-3 px-6 rounded-full flex items-center transition-all duration-300 ease-in-out transform hover:-translate-y-1">
                    See our public dashboard <ArrowRight className="h-5 w-5 ml-2" />
                </button>
            </Animated>
        </div>
    </section>
);

const ResourceCard: React.FC<{ title: string; description: string; link: string; }> = ({ title, description, link }) => (
    <Animated>
      <a href={link} className="block bg-white p-6 rounded-2xl border border-gray-200 group hover:border-lime-400 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 h-full">
          <h3 className="font-bold text-lg">{title}</h3>
          <p className="mt-2 text-gray-600">{description}</p>
          <div className="mt-4 flex items-center text-lime-600 font-semibold">
              Read more 
              <ArrowRight className="h-5 w-5 ml-2 transform group-hover:translate-x-1 transition-transform duration-300" />
          </div>
      </a>
    </Animated>
);

const ResourcesSection: React.FC<{ id?: string }> = ({ id }) => (
    <section id={id} className="container mx-auto px-6 py-20">
        <Animated>
          <h2 className="text-4xl font-bold text-center">Resources to help you grow</h2>
        </Animated>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <ResourceCard 
                title="The ultimate guide to social media marketing"
                description="Learn how to create a winning social media strategy for your business."
                link="#"
            />
            <ResourceCard 
                title="How to use hashtags to grow your audience"
                description="A deep dive into the art and science of using hashtags effectively."
                link="#"
            />
            <ResourceCard 
                title="2024 Social Media Marketing Report"
                description="Get the latest trends and insights from our annual report."
                link="#"
            />
        </div>
    </section>
);

const CtaSection: React.FC<{ id?: string }> = ({ id }) => (
    <section id={id} className="bg-lime-400">
        <div className="container mx-auto px-6 py-20 text-center">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800">Start growing your brand today</h2>
            <p className="mt-4 text-xl text-gray-700 max-w-2xl mx-auto">Join 170,000+ other marketers and get started with a free 14-day trial.</p>
            <button className="mt-8 bg-gray-800 hover:bg-gray-900 text-white font-bold py-4 px-8 rounded-full flex items-center justify-center mx-auto text-lg transition-all duration-300 ease-in-out transform hover:-translate-y-1 hover:shadow-lg">
                Get started now <ArrowRight className="h-5 w-5 ml-2" />
            </button>
        </div>
    </section>
);

const Footer: React.FC = () => (
    <footer className="bg-gray-800 text-white">
        <div className="container mx-auto px-6 py-16">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
                {/* Product */}
                <div className="col-span-2 md:col-span-1">
                    <h3 className="font-bold tracking-wider uppercase">Product</h3>
                    <ul className="mt-4 space-y-2">
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Publishing</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Analytics</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Engagement</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Start Page</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Extras</a></li>
                    </ul>
                </div>
                {/* Support */}
                <div>
                    <h3 className="font-bold tracking-wider uppercase">Support</h3>
                    <ul className="mt-4 space-y-2">
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Help Center</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Status</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Changelog</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Product Roadmap</a></li>
                    </ul>
                </div>
                {/* Company */}
                <div>
                    <h3 className="font-bold tracking-wider uppercase">Company</h3>
                    <ul className="mt-4 space-y-2">
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">About</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Transparency</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Careers</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Blog</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Press</a></li>
                    </ul>
                </div>
                {/* Resources */}
                <div>
                    <h3 className="font-bold tracking-wider uppercase">Resources</h3>
                    <ul className="mt-4 space-y-2">
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Social Media Marketing</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Content Marketing</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Facebook Marketing</a></li>
                        <li><a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">Instagram Marketing</a></li>
                    </ul>
                </div>
                {/* Social */}
                <div className="col-span-2 md:col-span-4 lg:col-span-2">
                    <h3 className="font-bold tracking-wider uppercase">Follow Us</h3>
                    <div className="flex space-x-4 mt-4">
                        <a href="#" className="text-gray-400 hover:text-white transition-transform transform hover:scale-110 duration-200"><FacebookIcon className="h-6 w-6" /></a>
                        <a href="#" className="text-gray-400 hover:text-white transition-transform transform hover:scale-110 duration-200"><InstagramIcon className="h-6 w-6" /></a>
                        <a href="#" className="text-gray-400 hover:text-white transition-transform transform hover:scale-110 duration-200"><TwitterXIcon className="h-6 w-6" /></a>
                        <a href="#" className="text-gray-400 hover:text-white transition-transform transform hover:scale-110 duration-200"><LinkedInIcon className="h-6 w-6" /></a>
                        <a href="#" className="text-gray-400 hover:text-white transition-transform transform hover:scale-110 duration-200"><PinterestIcon className="h-6 w-6" /></a>
                    </div>
                </div>
            </div>
            <div className="mt-12 border-t border-gray-700 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
                <p>&copy; 2024 Buffer | Privacy | Terms | Security</p>
                <div className="flex items-center mt-4 md:mt-0">
                    <BufferLogo className="h-6 w-auto mr-2" />
                    <span>A Buffer Product</span>
                </div>
            </div>
        </div>
    </footer>
);

export default App;