import React, { useState, useMemo, useEffect } from "react";

// --- Minimal Fallback State ---
// Used when initial fetch fails before attempting to load the JSON file.
const MINIMAL_FALLBACK = {
  userStats: { rank: 'N/A', points: 0, badges: [] },
  rankings: [],
};

// --- Helper Components ---
const StatCard = ({ title, value, description, colorVar }) => (
  <div
    className="p-5 rounded-xl shadow-lg mb-4 border-l-4 transition duration-300 hover:shadow-xl"
    style={{
      backgroundColor: 'var(--panel)',
      color: 'var(--foreground)',
      borderColor: `var(--${colorVar}-border)`, // e.g., var(--rank-border)
    }}
  >
  <h3 className="text-sm font-semibold uppercase" style={{ color: 'var(--foreground)', opacity: 0.7 }}>{title}</h3>
    <p 
        className="text-3xl font-extrabold mt-1" 
        style={{ color: `var(--${colorVar}-text)` }} // e.g., var(--rank-text)
    >
        {value}
    </p>
  <p className="text-xs mt-2" style={{ color: 'var(--foreground)', opacity: 0.6 }}>{description}</p>
  </div>
);

const Badge = ({ type }) => {
  let emoji, title, colorClass;
  switch (type) {
    case "gold":
      emoji = "🏆"; title = "Master Gold"; colorClass = "bg-yellow-100 text-yellow-600"; break;
    case "silver": 
      emoji = "🥈"; title = "Advanced Silver"; colorClass = "bg-gray-200 text-gray-600"; break;
    case "bronze":
      emoji = "🥉"; title = "Foundations Bronze"; colorClass = "bg-amber-100 text-amber-600"; break;
    default:
      emoji = "⚪"; title = "Unranked"; colorClass = "bg-gray-100 text-gray-400";
  }
  return <span title={title} className={`text-xl p-1 rounded-full ${colorClass}`}>{emoji}</span>;
};

const BadgeDisplay = ({ badges }) => (
  <div
    className="p-5 rounded-xl shadow-lg border border-gray-200"
    style={{
      backgroundColor: 'var(--panel)',
      color: 'var(--foreground)',
      borderColor: 'var(--border)',
    }}
  >
    <h3 className="text-sm font-semibold uppercase mb-3" style={{ color: 'var(--foreground)', opacity: 0.7 }}>
      Your Badges ({badges.length})
    </h3>
    <div className="flex flex-wrap gap-3">
      {badges.length > 0 ? (
        badges.map((badge, idx) => <Badge key={idx} type={badge} />)
      ) : (
        <p className="italic text-sm" style={{ color: 'var(--foreground)', opacity: 0.6 }}>No badges earned yet.</p>
      )}
    </div>
  </div>
);

// --- Main Component ---
export default function LeaderboardPage() {
  const [leaderboardData, setLeaderboardData] = useState(MINIMAL_FALLBACK);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState("rank");
  const [sortAsc, setSortAsc] = useState(true);
  
  // Asynchronous data fetching logic
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      let data = null;
      let isSuccess = false;
      
      // 1. Attempt to fetch from the backend API
      try {
        const apiRes = await fetch('/api/leaderboard');
        if (apiRes.ok) {
          data = await apiRes.json();
          isSuccess = true;
          console.log('Successfully fetched data from backend API.');
        } else {
          console.warn(`Backend API fetch failed with status: ${apiRes.status}`);
        }
      } catch (apiError) {
        console.warn('Backend API fetch failed due to error:', apiError.message);
      }

      // 2. If API fetch failed, fall back to local dummy JSON file
      if (!isSuccess) {
        console.info('Falling back to local dummy data fetch...');
        try {
          // Note: Path references the location of the dummy data file
          // Fix: Removed leading './' to resolve URL parsing issue in this environment.
          const dummyRes = await fetch('dummy/leaderboard_data.json'); 
          if (dummyRes.ok) {
            data = await dummyRes.json();
            isSuccess = true;
            console.log('Successfully loaded data from dummy/leaderboard_data.json.');
          } else {
            console.error(`Local dummy data fetch failed with status: ${dummyRes.status}.`);
          }
        } catch (dummyError) {
          console.error('Local dummy data fetch failed due to error:', dummyError.message);
        }
      }

      // 3. Set data or minimal fallback
      setLeaderboardData(data || MINIMAL_FALLBACK);
      setIsLoading(false);
    };

    fetchData();
  }, []);

  const { userStats, rankings } = leaderboardData;

  // Filtered + Sorted leaderboard
  const filteredRankings = useMemo(() => {
    return [...rankings]
      .filter((r) => r.user.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];
        
        // Custom logic for badges count
        if (sortField === "badges") {
          valA = a.badges.length;
          valB = b.badges.length;
          // Sort by count descending by default
          const comparison = valA - valB;
          return sortAsc ? comparison : -comparison;
        }
        
        // For rank and points (numerical)
        if (sortField === "rank" || sortField === "points") {
          const comparison = valA - valB;
          return sortAsc ? comparison : -comparison;
        }

        // For user name (string comparison)
        if (sortField === "user") {
            const comparison = valA.localeCompare(valB);
            return sortAsc ? comparison : -comparison;
        }
        
        return 0;
      });
  }, [search, sortField, sortAsc, rankings]);

  const handleSort = (field) => {
    if (sortField === field) setSortAsc(!sortAsc);
    else {
      setSortField(field);
      // Default sort direction logic (same as previous)
      const defaultAsc = field === 'rank' || field === 'user';
      setSortAsc(defaultAsc);
    }
  };
  
  // Icon to show sort direction
  const SortArrow = ({ field }) => {
      if (sortField !== field) return null;
      return <span className="ml-1">{sortAsc ? '▲' : '▼'}</span>;
  }
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}>
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent"></div>
        <p className="ml-4 text-xl font-semibold">Loading Leaderboard...</p>
      </div>
    );
  }

  // Helper function to get rank styling - NEW
  const getRankStyle = (rank) => {
    switch (rank) {
      case 1:
        return "bg-yellow-50 text-yellow-700 ring-2 ring-yellow-400";
      case 2:
        return "bg-gray-100 text-gray-700 ring-2 ring-gray-400";
      case 3:
        return "bg-amber-50 text-amber-700 ring-2 ring-amber-400";
      default:
        return "bg-gray-50 text-gray-600";
    }
  };


  return (
    // Define CSS variables for theming in the outermost container
    <div
      className="min-h-screen p-6 lg:p-10 font-inter"
      style={{

        
        // Primary Accent Color (Indigo)
        '--primary': '#4F46E5', // Indigo-600
        '--highlight': '#EEF2FF', // Indigo-100 (for 'You' row)

        // Stat Card Colors
        // '--rank-text': '#F59E0B', // Amber-500
        '--rank-border': '#F59E0B',
        // '--points-text': '#10B981', // Emerald-500
        '--points-border': '#10B981',

        backgroundColor: 'var(--background)',
        color: 'var(--foreground)',
      }}
    >
      <div className="w-full max-w-6xl mx-auto">
        <h1 className="text-4xl font-extrabold mb-2 text-center lg:text-left" style={{ color: 'var(--foreground)' }}>
          🏆 Student Leaderboard
        </h1>
        <p className="text-lg mb-8 text-center lg:text-left" style={{ color: 'var(--foreground)', opacity: 0.9 }}>
          See how you stack up against your peers across all courses!
        </p>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Stats Section (1/3 width) */}
          <div className="lg:w-1/3 w-full flex-shrink-0">
            <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--foreground)' }}>Your Stats</h2>
            <StatCard
              title="Global Rank"
              value={`#${userStats.rank}`}
              description="Your current position among all users."
              colorVar="rank"
            />
            <StatCard
              title="Total Points"
              value={`${userStats.points} XP`}
              description="Keep learning to earn more experience points!"
              colorVar="points"
            />
            <BadgeDisplay badges={userStats.badges} />
          </div>

          {/* Leaderboard Table (2/3 width) */}
          <div
            className="lg:w-2/3 w-full flex-grow p-6 rounded-xl shadow-2xl border"
            style={{
                backgroundColor: 'var(--panel)',
                borderColor: 'var(--border)',
            }}
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
              <h2 className="text-2xl font-semibold" style={{ color: 'var(--foreground)' }}>Top Scorers Ranking</h2>
              <input
                type="text"
                placeholder="Search student..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="px-4 py-2 border rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 w-full sm:w-64 transition duration-150"
                style={{
                    backgroundColor: 'var(--panel-2)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground)',
                }}
              />
            </div>

            {/* Scrolling container for the table body */}
            <div 
                className="overflow-x-auto overflow-y-auto max-h-[500px] rounded-lg border" 
                style={{ borderColor: 'var(--border)' }}
            >
              <table className="min-w-full divide-y" style={{ borderColor: 'var(--border)' }}>
                <thead>
                  <tr
                    // Added sticky top-0 z-10 for the sticky header effect
                    className="text-xs font-bold uppercase tracking-wider sticky top-0 z-10"
                    style={{
                        backgroundColor: 'var(--panel-2)',
                        color: 'var(--foreground)',
                        opacity: 0.85,
                    }}
                  >
                    {/* Rank Header */}
                    <th onClick={() => handleSort("rank")} className="px-6 py-3 text-left cursor-pointer hover:opacity-80 transition duration-150 rounded-tl-lg">
                      Rank <SortArrow field="rank" />
                    </th>
                    {/* User Header */}
                    <th onClick={() => handleSort("user")} className="px-6 py-3 text-left cursor-pointer hover:opacity-80 transition duration-150">
                      User <SortArrow field="user" />
                    </th>
                    {/* Points Header */}
                    <th onClick={() => handleSort("points")} className="px-6 py-3 text-right cursor-pointer hover:opacity-80 transition duration-150">
                      Points <SortArrow field="points" />
                    </th>
                    {/* Badges Header */}
                    <th onClick={() => handleSort("badges")} className="px-6 py-3 text-center cursor-pointer hover:opacity-80 transition duration-150 rounded-tr-lg">
                      Badges <SortArrow field="badges" />
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                  {filteredRankings.map((row) => {
                    const isCurrentUser = row.user === "You";
                    // Apply styling based on rank
                    const rankStyle = getRankStyle(row.rank);
                    // Decide what to display if the user name is "You"
                    const displayName = row.user === "You" ? `Student ${row.rank}` : row.user;
                    
                    return (
                      <tr
                        key={row.rank}
                        className={`transition duration-150 ${isCurrentUser ? 'font-bold' : ''} ${!isCurrentUser ? 'hover:bg-gray-50' : ''}`}
                        style={{
                            backgroundColor: isCurrentUser ? 'var(--highlight)' : 'var(--panel)',
                        }}
                      >
                        {/* RANK CELL: Enhanced with circular badge/styling */}
                        <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: 'var(--foreground)' }}>
                          <span className={`inline-flex items-center justify-center h-8 w-8 rounded-full shadow-md text-xs font-extrabold ${rankStyle}`}>
                            {row.rank <= 3 ? (
                                row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : '🥉'
                            ) : `#${row.rank}`}
                          </span>
                        </td>
                        
                        {/* USER CELL */}
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex items-center" style={{ color: 'var(--foreground)' }}>
                          {isCurrentUser && (
                            <span
                              className="text-xs px-3 py-1 rounded-full mr-3 font-semibold shadow-sm"
                              style={{
                                backgroundColor: 'var(--primary)',
                                color: 'var(--foreground)',
                              }}
                            >
                              You
                            </span>
                          )}
                          {displayName}
                        </td>
                        
                        {/* POINTS CELL */}
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-mono font-bold" style={{ color: 'var(--foreground)', opacity: 0.9 }}>
                          {row.points}
                        </td>
                        
                        {/* BADGES CELL */}
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-center" style={{ color: 'var(--foreground)', opacity: 0.9 }}>
                          <div className="flex justify-center space-x-2">
                              {row.badges.map((badge, idx) => (
                                <Badge key={idx} type={badge} />
                              ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
      {filteredRankings.length === 0 && (
        <div className="p-6 text-center italic" style={{ color: 'var(--foreground)', opacity: 0.6 }}>No users match your search query.</div>
      )}
          </div>
        </div>
      </div>
    </div>
  );
}
