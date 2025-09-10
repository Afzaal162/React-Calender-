import React, { useState, useEffect } from 'react';
import { Calendar, Moon, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import './App.css';

// Calendar data (only Gregorian & Hijri now)
const calendars = {
  english: {
    name: 'Gregorian',
    emoji: '📅',
    icon: Calendar,
    color: 'english',
    months: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ]
  },
  islamic: {
    name: 'Hijri',
    emoji: '🌙',
    icon: Moon,
    color: 'islamic',
    months: [
      'Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani',
      'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban',
      'Ramadan', 'Shawwal', 'Dhul-Qidah', 'Dhul-Hijjah'
    ]
  }
};

// Islamic calendar months with approximate days (lunar calendar varies)
const islamicMonthDays = [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29];

// Conversion mappings
const monthConversions = {
  January: { islamic: 'Rajab-Shaban' },
  February: { islamic: 'Shaban-Ramadan' },
  March: { islamic: 'Ramadan-Shawwal' },
  April: { islamic: 'Shawwal-Dhul-Qidah' },
  May: { islamic: 'Dhul-Qidah-Dhul-Hijjah' },
  June: { islamic: 'Dhul-Hijjah-Muharram' },
  July: { islamic: 'Muharram-Safar' },
  August: { islamic: 'Safar-Rabi al-Awwal' },
  September: { islamic: 'Rabi al-Awwal-Rabi al-Thani' },
  October: { islamic: 'Rabi al-Thani-Jumada al-Awwal' },
  November: { islamic: 'Jumada al-Awwal-Jumada al-Thani' },
  December: { islamic: 'Jumada al-Thani-Rajab' },

  // Islamic months mapping back
  Muharram: { english: 'July-August' },
  Safar: { english: 'August' },
  'Rabi al-Awwal': { english: 'August-September' },
  'Rabi al-Thani': { english: 'September-October' },
  'Jumada al-Awwal': { english: 'October-November' },
  'Jumada al-Thani': { english: 'November-December' },
  Rajab: { english: 'December-January' },
  Shaban: { english: 'January-February' },
  Ramadan: { english: 'February-March' },
  Shawwal: { english: 'March-April' },
  'Dhul-Qidah': { english: 'April-May' },
  'Dhul-Hijjah': { english: 'May-June' }
};

const CalendarButton = ({ calendar, isActive, onClick }) => {
  const Icon = calendars[calendar].icon;
  
  return (
    <button
      onClick={() => onClick(calendar)}
      className={`calendar-button ${isActive ? 'active' : 'inactive'} ${calendars[calendar].color}`}
    >
      <div className={`calendar-button-bg-overlay ${calendars[calendar].color}`}></div>
      <div className="calendar-button-content">
        <div className="calendar-button-icon-wrapper">
          <div className="calendar-button-icon">
            <Icon size={24} />
          </div>
        </div>
        <div className="calendar-button-name">{calendars[calendar].name}</div>
        <div className="calendar-button-type">Calendar</div>
      </div>
    </button>
  );
};

const getDaysInMonth = (year, month, calendarType) => {
  if (calendarType === 'english') {
    return new Date(year, month + 1, 0).getDate();
  } else if (calendarType === 'islamic') {
    return islamicMonthDays[month];
  }
  return 30;
};

const getFirstDayOfMonth = (year, month, calendarType) => {
  if (calendarType === 'english') {
    return new Date(year, month, 1).getDay();
  }
  return 0;
};

const CalendarGrid = ({ year, month, calendarType, onDateClick, selectedDate }) => {
  const daysInMonth = getDaysInMonth(year, month, calendarType);
  const firstDay = getFirstDayOfMonth(year, month, calendarType);
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let day = 1; day <= daysInMonth; day++) days.push(day);

  const today = new Date();
  const isCurrentMonth = calendarType === 'english' &&
    year === today.getFullYear() &&
    month === today.getMonth();

  return (
    <div className="calendar-grid-container">
      <div className="calendar-header">
        <div className={`calendar-title-badge ${calendars[calendarType].color}`}>
          <span className="calendar-title-emoji">{calendars[calendarType].emoji}</span>
          <h2 className="calendar-title-text">
            {calendars[calendarType].months[month]} {year}
          </h2>
        </div>
      </div>

      <div className="calendar-weekdays">
        {daysOfWeek.map((day, index) => (
          <div 
            key={day} 
            className={`calendar-weekday animate-delay-${index + 1}00`}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {day}
          </div>
        ))}
      </div>

      <div className="calendar-days-grid">
        {days.map((day, index) => {
          if (day === null) return <div key={index} style={{height: '3rem'}}></div>;

          const isToday = isCurrentMonth && day === today.getDate();
          const isSelected = selectedDate &&
            selectedDate.day === day &&
            selectedDate.month === month &&
            selectedDate.year === year &&
            selectedDate.calendarType === calendarType;

          let dayClass = 'calendar-day';
          if (isSelected) {
            dayClass += ` selected ${calendars[calendarType].color}`;
          } else if (isToday) {
            dayClass += ' today';
          } else {
            dayClass += ' normal';
          }

          return (
            <button
              key={index}
              onClick={() => onDateClick(day, month, year, calendarType)}
              className={dayClass}
              style={{ animationDelay: `${index * 20}ms` }}
            >
              <span className="calendar-day-number">{day}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const DateDetail = ({ selectedDate }) => {
  if (!selectedDate) return null;
  
  const { day, month, year, calendarType } = selectedDate;
  const monthName = calendars[calendarType].months[month];
  const currentCalendar = calendars[calendarType];
  const conversions = monthConversions[monthName];

  return (
    <div className="date-detail-container">
      <div className="date-detail-header">
        <div className={`selected-date-badge ${currentCalendar.color}`}>
          <span className="selected-date-emoji">{currentCalendar.emoji}</span>
          <div className="selected-date-text">
            <h3>{day} {monthName} {year}</h3>
            <p>Selected from {currentCalendar.name}</p>
          </div>
        </div>
      </div>

      <div className="conversions-grid">
        {Object.entries(conversions).map(([calendarTypeKey, monthName], index) => {
          const targetCalendar = calendars[calendarTypeKey];
          const Icon = targetCalendar.icon;
          
          return (
            <div
              key={calendarTypeKey}
              className={`conversion-card ${targetCalendar.color}`}
              style={{ animationDelay: `${index * 200}ms` }}
            >
              <div className="conversion-card-bg-pattern"></div>
              <div className="conversion-card-content">
                <div className="conversion-card-header">
                  <div className="conversion-card-icon">
                    <Icon size={20} />
                  </div>
                  <span className="conversion-card-name">{targetCalendar.name}</span>
                </div>
                <div className="conversion-card-date">≈ {monthName}</div>
                <div className="conversion-card-note">
                  Approximate equivalent
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const NavigationControls = ({ year, month, calendarType, onNavigate }) => {
  const handlePrevious = () => {
    if (month === 0) onNavigate(year - 1, 11);
    else onNavigate(year, month - 1);
  };
  
  const handleNext = () => {
    if (month === 11) onNavigate(year + 1, 0);
    else onNavigate(year, month + 1);
  };

  return (
    <div className="navigation-container">
      <button onClick={handlePrevious} className="nav-button prev">
        <ChevronLeft size={20} />
        <span>Previous</span>
      </button>
      
      <div className={`current-month-display ${calendars[calendarType].color}`}>
        {calendars[calendarType].months[month]} {year}
      </div>
      
      <button onClick={handleNext} className="nav-button next">
        <span>Next</span>
        <ChevronRight size={20} />
      </button>
    </div>
  );
};

const TodayInfo = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  let hijriDay = '';
  let hijriMonthName = '';
  let hijriYear = '';

  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    const parts = formatter.formatToParts(time);
    hijriDay = parts.find(p => p.type === 'day')?.value || '';
    hijriMonthName = parts.find(p => p.type === 'month')?.value || '';
    hijriYear = parts.find(p => p.type === 'year')?.value || '';
  } catch (err) {
    hijriDay = time.getDate();
    hijriMonthName = calendars.islamic.months[(time.getMonth() + 7) % 12];
    hijriYear = time.getFullYear() - 579;
  }

  return (
    <div className="today-info-card">
      <div className="today-info-header">
        <div className="today-info-title">
          <Clock size={24} className="clock-icon" />
          <h3>Today Across Calendars</h3>
        </div>
        <p className="today-info-time">
          {time.toLocaleTimeString()} • {time.toLocaleDateString('en-US', { weekday: 'long' })}
        </p>
      </div>
      
      <div className="today-calendars-grid">
        {/* English */}
        <div className="today-calendar-card gregorian">
          <div className="today-calendar-header">
            <Calendar size={20} />
            <span className="today-calendar-name">Gregorian</span>
          </div>
          <div className="today-calendar-date">
            {time.toLocaleDateString("en-US", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>
        </div>

        {/* Islamic */}
        <div className="today-calendar-card hijri">
          <div className="today-calendar-header">
            <Moon size={20} />
            <span className="today-calendar-name">Hijri</span>
          </div>
          <div className="today-calendar-date">
            {hijriDay} {hijriMonthName} {hijriYear}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function MultiCalendarSystem() {
  const [activeCalendar, setActiveCalendar] = useState('english');
  const [selectedDate, setSelectedDate] = useState(null);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());

  const getCalendarYear = (calendarType) => {
    if (calendarType === 'islamic') return currentYear - 579;
    return currentYear;
  };

  const handleCalendarSwitch = (calendarType) => {
    setActiveCalendar(calendarType);
    setSelectedDate(null);
  };

  const handleDateClick = (day, month, year, calendarType) => {
    setSelectedDate({ day, month, year, calendarType });
  };

  const handleNavigate = (year, month) => {
    setCurrentYear(year);
    setCurrentMonth(month);
    setSelectedDate(null);
  };

  const displayYear = getCalendarYear(activeCalendar);

  return (
    <div className="calendar-container">
      <div className="bg-animated-orb bg-orb-1"></div>
      <div className="bg-animated-orb bg-orb-2"></div>

      <div className="calendar-wrapper">
        <div className="main-header">
          <h1 className="main-title">Multi-Calendar System</h1>
          <p className="main-subtitle">
            Navigate seamlessly between Gregorian & Hijri calendars
          </p>
        </div>

        <TodayInfo />

        <div className="calendar-buttons-container">
          {Object.keys(calendars).map((calendarType, index) => (
            <div 
              key={calendarType}
              className={`animate-delay-${(index + 1) * 200}`}
            >
              <CalendarButton
                calendar={calendarType}
                isActive={activeCalendar === calendarType}
                onClick={handleCalendarSwitch}
              />
            </div>
          ))}
        </div>

        <NavigationControls
          year={currentYear}
          month={currentMonth}
          calendarType={activeCalendar}
          onNavigate={handleNavigate}
        />

        <div style={{marginBottom: '2rem'}}>
          <CalendarGrid
            year={displayYear}
            month={currentMonth}
            calendarType={activeCalendar}
            onDateClick={handleDateClick}
            selectedDate={selectedDate}
          />
        </div>

        {selectedDate && (
          <DateDetail
            selectedDate={selectedDate}
            activeCalendar={activeCalendar}
          />
        )}

        <div className="footer">
          <p className="footer-main">
            ✨ Click any date to explore cross-calendar conversions
          </p>
          <p className="footer-note">
            🔴 Red highlights today's date • 🎯 Blue shows your selection
          </p>
        </div>
      </div>
    </div>
  );
}
