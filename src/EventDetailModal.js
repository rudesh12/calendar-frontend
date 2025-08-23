import React from "react";
import { X, Clock, Calendar as CalendarIcon, Link2, Timer, Globe, MapPin, Tag } from "lucide-react";

export default function EventDetailModal({ event, onClose }) {
  if (!event) return null;

  const formatDate = (date) => {
    if (!date) return "?";
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (date) => {
    if (!date) return "--";
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (duration) => {
    if (!duration) return null;
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    return hours > 0 ? `${hours}h${minutes > 0 ? ` ${minutes}m` : ''}` : `${minutes}m`;
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'DSA': return { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-800 dark:text-blue-300' };
      case 'ML': return { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-800 dark:text-green-300' };
      case 'Internship': return { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-800 dark:text-amber-300' };
      default: return { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-800 dark:text-red-300' };
    }
  };

  const addToGoogleCalendar = () => {
    const startDate = event.date ? new Date(event.date).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '') : '';
    const endDate = event.endDate ? new Date(event.endDate).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '') : '';
    
    const url = `https://calendar.google.com/calendar/u/0/r/eventedit?text=${encodeURIComponent(event.title)}&dates=${startDate}/${endDate}&details=${encodeURIComponent(event.description || "")}&location=${encodeURIComponent(event.platform || "")}`;
    window.open(url, "_blank");
  };

  const categoryStyle = getCategoryColor(event.category);

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        {/* Close Button */}
        <button
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={20} />
        </button>

        {/* Title */}
        <h2 className="modal-title">{event.title}</h2>

        {/* Event Details Grid */}
        <div className="event-details-grid">
          {/* Date */}
          <div className="detail-item">
            <CalendarIcon className="detail-icon" />
            <div className="detail-content">
              <span className="detail-label">Date</span>
              <span className="detail-value">
                {formatDate(event.date)}
                {event.endDate && event.endDate !== event.date && (
                  <> → {formatDate(event.endDate)}</>
                )}
              </span>
            </div>
          </div>

          {/* Time */}
          <div className="detail-item">
            <Clock className="detail-icon" />
            <div className="detail-content">
              <span className="detail-label">Time</span>
              <span className="detail-value">
                {formatTime(event.date)}
                {event.endDate && (
                  <> - {formatTime(event.endDate)}</>
                )}
              </span>
            </div>
          </div>

          {/* Duration */}
          {event.duration && (
            <div className="detail-item">
              <Timer className="detail-icon" />
              <div className="detail-content">
                <span className="detail-label">Duration</span>
                <span className="detail-value">{formatDuration(event.duration)}</span>
              </div>
            </div>
          )}

          {/* Platform */}
          {event.platform && (
            <div className="detail-item">
              <Globe className="detail-icon" />
              <div className="detail-content">
                <span className="detail-label">Platform</span>
                <span className="detail-value">{event.platform}</span>
              </div>
            </div>
          )}

          {/* Location */}
          {event.location && (
            <div className="detail-item">
              <MapPin className="detail-icon" />
              <div className="detail-content">
                <span className="detail-label">Location</span>
                <span className="detail-value">{event.location}</span>
              </div>
            </div>
          )}

          {/* Category */}
          <div className="detail-item">
            <Tag className="detail-icon" />
            <div className="detail-content">
              <span className="detail-label">Category</span>
              <span className={`category-badge ${categoryStyle.bg} ${categoryStyle.text}`}>
                {event.category}
              </span>
            </div>
          </div>

          {/* Link */}
          {event.url && (
            <div className="detail-item detail-item-full">
              <Link2 className="detail-icon" />
              <div className="detail-content">
                <span className="detail-label">Link</span>
                <a
                  href={event.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="event-link"
                >
                  Open Event Page
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Description */}
        {event.description && (
          <div className="event-description">
            <h4>Description</h4>
            <p>{event.description}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="modal-actions">
          <button
            className="btn btn-primary"
            onClick={addToGoogleCalendar}
          >
            <CalendarIcon size={16} />
            Add to Calendar
          </button>
          {event.url && (
            <a
              href={event.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              <Link2 size={16} />
              Visit Event
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
