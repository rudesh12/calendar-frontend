import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import axios from 'axios';
import { Calendar, Trophy, Briefcase, Settings, Plus, RefreshCw, Search, Filter, Moon, Sun, Trash2 } from 'lucide-react';
import EventDetailModal from './EventDetailModal';
import './App.css';

const API_BASE = 'https://calender-pq40.onrender.com';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [darkMode, setDarkMode] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [stats, setStats] = useState({
    totalContests: 0,
    totalInternships: 0,
    upcomingThisWeek: 0,
    activeAPIs: 1
  });

  // Filters
  const [filters, setFilters] = useState({
    category: '',
    search: '',
    startDate: '',
    endDate: ''
  });

  // Form data for adding events
  const [newEvent, setNewEvent] = useState({
    title: '',
    date: '',
    category: 'Contest',
    description: ''
  });

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    calculateStats();
    applyFilters();
  }, [events]);

  useEffect(() => {
    applyFilters();
  }, [filters]);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE}/events?limit=300`);
      setEvents(response.data);
      showMessage('Events loaded successfully', 'success');
    } catch (error) {
      showMessage('Failed to load events', 'error');
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshContests = async (daysBack = 10) => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE}/refresh-contests`, {
        params: {
          limit: 300,
          days_ago: daysBack
        }
      });
      showMessage(`Added ${response.data.added} contests (${response.data.total_fetched} fetched). ${response.data.time_range}`, 'success');
      await loadEvents();
    } catch (error) {
      showMessage('Failed to refresh contests', 'error');
      console.error('Error refreshing contests:', error);
    } finally {
      setLoading(false);
    }
  };

  const addEvent = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/events`, {
        ...newEvent,
        date: new Date(newEvent.date).toISOString()
      });
      setNewEvent({ title: '', date: '', category: 'Contest', description: '' });
      showMessage('Event added successfully', 'success');
      await loadEvents();
    } catch (error) {
      showMessage('Failed to add event', 'error');
      console.error('Error adding event:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    
    setLoading(true);
    try {
      await axios.delete(`${API_BASE}/events/${eventId}`);
      showMessage('Event deleted successfully', 'success');
      await loadEvents();
    } catch (error) {
      showMessage('Failed to delete event', 'error');
      console.error('Error deleting event:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const now = new Date();
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    const contests = events.filter(e => e.category !== 'Internship');
    const internships = events.filter(e => e.category === 'Internship');
    const upcomingThisWeek = events.filter(e => {
      const eventDate = new Date(e.date);
      return eventDate >= now && eventDate <= weekFromNow;
    });

    setStats({
      totalContests: contests.length,
      totalInternships: internships.length,
      upcomingThisWeek: upcomingThisWeek.length,
      activeAPIs: 1
    });
  };

  const applyFilters = () => {
    let filtered = [...events];

    if (filters.category) {
      filtered = filtered.filter(e => e.category === filters.category);
    }

    if (filters.search) {
      filtered = filtered.filter(e => 
        e.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        e.description?.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    if (filters.startDate) {
      filtered = filtered.filter(e => new Date(e.date) >= new Date(filters.startDate));
    }

    if (filters.endDate) {
      filtered = filtered.filter(e => new Date(e.date) <= new Date(filters.endDate));
    }

    setFilteredEvents(filtered);
  };

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  const formatEventForCalendar = (event) => ({
    id: event.id,
    title: event.title,
    start: event.date,
    end: event.endDate,
    backgroundColor: getCategoryColor(event.category),
    borderColor: getCategoryColor(event.category),
    extendedProps: event
  });

  const getCategoryColor = (category) => {
    switch (category) {
      case 'DSA': return '#3b82f6';
      case 'ML': return '#10b981';
      case 'Internship': return '#f59e0b';
      default: return '#ef4444';
    }
  };

  const getRecentEvents = (limit = 5) => {
    return events
      .sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated))
      .slice(0, limit);
  };

  const getUpcomingEvents = (limit = 5) => {
    const now = new Date();
    return events
      .filter(e => new Date(e.date) > now)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, limit);
  };

  const formatTimeUntil = (date) => {
    const now = new Date();
    const eventDate = new Date(date);
    const diff = eventDate - now;
    
    if (diff < 0) return 'Started';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    return `${hours}h`;
  };

  return (
    <div className={`app ${darkMode ? 'dark' : ''}`}>
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <h1 className="app-title">
            <Calendar className="app-icon" />
            Contest & Internship Calendar
          </h1>
          <div className="header-actions">
            <button 
              className="btn btn-primary"
              onClick={refreshContests}
              disabled={loading}
            >
              <RefreshCw className={`icon ${loading ? 'spinning' : ''}`} />
              Refresh
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? <Sun className="icon" /> : <Moon className="icon" />}
            </button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="nav">
        <div className="nav-content">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: Calendar },
            { id: 'contests', label: 'Contests', icon: Trophy },
            { id: 'internships', label: 'Internships', icon: Briefcase },
            { id: 'calendar', label: 'Calendar', icon: Calendar },
            { id: 'add', label: 'Add Event', icon: Plus },
            { id: 'settings', label: 'Settings', icon: Settings }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${currentView === id ? 'active' : ''}`}
              onClick={() => setCurrentView(id)}
            >
              <Icon className="icon" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Message */}
      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {/* Main Content */}
      <main className="main">
        {/* Dashboard */}
        {currentView === 'dashboard' && (
          <div className="dashboard">
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{stats.totalContests}</div>
                <div className="stat-label">Total Contests</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.totalInternships}</div>
                <div className="stat-label">Total Internships</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.upcomingThisWeek}</div>
                <div className="stat-label">This Week</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.activeAPIs}</div>
                <div className="stat-label">Active APIs</div>
              </div>
            </div>

            <div className="dashboard-grid">
              <div className="dashboard-section">
                <h3>Recent Events</h3>
                <div className="event-list">
                  {getRecentEvents().map(event => (
                    <div key={event.id} className="event-item" onClick={() => setSelectedEvent(event)}>
                      <div className="event-details">
                        <div className="event-title">{event.title}</div>
                        <div className="event-meta">
                          <span className={`category-badge ${event.category.toLowerCase()}`}>
                            {event.category}
                          </span>
                          <span className="event-platform">{event.platform}</span>
                        </div>
                      </div>
                      <div className="event-time">
                        {formatTimeUntil(event.date)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="dashboard-section">
                <h3>Upcoming Events</h3>
                <div className="event-list">
                  {getUpcomingEvents().map(event => (
                    <div key={event.id} className="event-item" onClick={() => setSelectedEvent(event)}>
                      <div className="event-details">
                        <div className="event-title">{event.title}</div>
                        <div className="event-meta">
                          <span className={`category-badge ${event.category.toLowerCase()}`}>
                            {event.category}
                          </span>
                          <span className="event-date">
                            {new Date(event.date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="event-time">
                        {formatTimeUntil(event.date)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Contests */}
        {currentView === 'contests' && (
          <div className="contests">
            <div className="section-header">
              <h2>Contests</h2>
              <div className="filters">
                <div className="filter-group">
                  <Search className="icon" />
                  <input
                    type="text"
                    placeholder="Search contests..."
                    value={filters.search}
                    onChange={(e) => setFilters({...filters, search: e.target.value})}
                  />
                </div>
                <select 
                  value={filters.category}
                  onChange={(e) => setFilters({...filters, category: e.target.value})}
                >
                  <option value="">All Categories</option>
                  <option value="DSA">DSA</option>
                  <option value="ML">ML</option>
                  <option value="Contest">Contest</option>
                </select>
              </div>
            </div>
            
            <div className="table-container">
              <table className="events-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Platform</th>
                    <th>Duration</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.filter(e => e.category !== 'Internship').map(event => (
                    <tr key={event.id} onClick={() => setSelectedEvent(event)}>
                      <td>{event.title}</td>
                      <td>{new Date(event.date).toLocaleString()}</td>
                      <td>
                        <span className={`category-badge ${event.category.toLowerCase()}`}>
                          {event.category}
                        </span>
                      </td>
                      <td>{event.platform}</td>
                      <td>{event.duration ? `${Math.floor(event.duration / 3600)}h` : 'N/A'}</td>
                      <td>
                        <div className="action-buttons" onClick={(e) => e.stopPropagation()}>
                          {event.url && (
                            <a href={event.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
                              View
                            </a>
                          )}
                          {event.userAdded && (
                            <button 
                              className="btn btn-sm btn-danger"
                              onClick={() => deleteEvent(event.id)}
                            >
                              <Trash2 className="icon" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Internships */}
        {currentView === 'internships' && (
          <div className="internships">
            <div className="section-header">
              <h2>Internships</h2>
              <div className="filters">
                <div className="filter-group">
                  <Search className="icon" />
                  <input
                    type="text"
                    placeholder="Search internships..."
                    value={filters.search}
                    onChange={(e) => setFilters({...filters, search: e.target.value})}
                  />
                </div>
              </div>
            </div>
            
            <div className="table-container">
              <table className="events-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Deadline</th>
                    <th>Company</th>
                    <th>Location</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.filter(e => e.category === 'Internship').map(event => (
                    <tr key={event.id} onClick={() => setSelectedEvent(event)}>
                      <td>{event.title}</td>
                      <td>{new Date(event.date).toLocaleString()}</td>
                      <td>{event.platform}</td>
                      <td>{event.location}</td>
                      <td>
                        <div className="action-buttons" onClick={(e) => e.stopPropagation()}>
                          {event.url && (
                            <a href={event.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
                              Apply
                            </a>
                          )}
                          {event.userAdded && (
                            <button 
                              className="btn btn-sm btn-danger"
                              onClick={() => deleteEvent(event.id)}
                            >
                              <Trash2 className="icon" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Calendar */}
        {currentView === 'calendar' && (
          <div className="calendar-view">
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
              }}
              initialView="dayGridMonth"
              events={events.map(formatEventForCalendar)}
              eventClick={(info) => {
                setSelectedEvent(info.event.extendedProps);
                info.jsEvent.preventDefault();
              }}
              height="auto"
            />
          </div>
        )}

        {/* Add Event */}
        {currentView === 'add' && (
          <div className="add-event">
            <h2>Add New Event</h2>
            <form onSubmit={addEvent} className="event-form">
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Date & Time</label>
                <input
                  type="datetime-local"
                  value={newEvent.date}
                  onChange={(e) => setNewEvent({...newEvent, date: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select
                  value={newEvent.category}
                  onChange={(e) => setNewEvent({...newEvent, category: e.target.value})}
                >
                  <option value="Contest">Contest</option>
                  <option value="DSA">DSA</option>
                  <option value="ML">ML</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
                  rows="3"
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Adding...' : 'Add Event'}
              </button>
            </form>
          </div>
        )}

        {/* Settings */}
        {currentView === 'settings' && (
          <div className="settings">
            <h2>Settings</h2>
            <div className="settings-group">
              <h3>Appearance</h3>
              <div className="setting-item">
                <label>
                  <input
                    type="checkbox"
                    checked={darkMode}
                    onChange={(e) => setDarkMode(e.target.checked)}
                  />
                  Dark Mode
                </label>
              </div>
            </div>
            <div className="settings-group">
              <h3>API Status</h3>
              <div className="setting-item">
                <span>CLIST API</span>
                <span className="status-indicator active">Active</span>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Event Detail Modal */}
      <EventDetailModal 
        event={selectedEvent} 
        onClose={() => setSelectedEvent(null)} 
      />
    </div>
  );
}

export default App;
