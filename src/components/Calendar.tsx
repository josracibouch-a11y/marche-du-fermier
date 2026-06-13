import React from 'react';
import { Calendar as CalendarIcon, MapPin, Clock, ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarProps {
  language: 'fr' | 'en';
}

const mockEventsFr = [
  { id: 1, date: '15 Juin', title: 'Fête de la Fraise', time: '10:00 - 16:00', location: 'Kiosque Principal', description: 'Dégustation gratuite de nos premières fraises de la saison !' },
  { id: 2, date: '22 Juin', title: 'Atelier Sirop d\'Érable', time: '13:00 - 15:00', location: 'Érablière', description: 'Découvrez comment nous fabriquons notre sirop artisanal.' },
  { id: 3, date: '01 Juil', title: 'Marché Festif', time: '09:00 - 17:00', location: 'Place Centrale', description: 'Musique live, artisans locaux et rabais spéciaux sur tous les légumes.' }
];

const mockEventsEn = [
  { id: 1, date: 'June 15', title: 'Strawberry Festival', time: '10:00 AM - 4:00 PM', location: 'Main Stand', description: 'Free tasting of our first strawberries of the season!' },
  { id: 2, date: 'June 22', title: 'Maple Syrup Workshop', time: '1:00 PM - 3:00 PM', location: 'Sugar Shack', description: 'Discover how we craft our artisanal syrup.' },
  { id: 3, date: 'July 01', title: 'Festive Market', time: '9:00 AM - 5:00 PM', location: 'Central Plaza', description: 'Live music, local artisans, and special discounts on all vegetables.' }
];

export default function Calendar({ language }: CalendarProps) {
  const events = language === 'fr' ? mockEventsFr : mockEventsEn;
  const daysFr = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const daysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const days = language === 'fr' ? daysFr : daysEn;

  // Simple array to generate 35 days for a mock month calendar
  const calendarDays = Array.from({ length: 35 }, (_, i) => i - 2);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      
      {/* Header section - Keeping the original text as requested */}
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h2 className="font-display font-extrabold text-3xl tracking-tight text-stone-900 flex items-center gap-3">
            <CalendarIcon className="w-8 h-8 text-brand-green-700" />
            {language === 'fr' ? "Calendrier des Récoltes" : "Harvest Calendar"}
          </h2>
          <p className="text-stone-500 mt-2 max-w-2xl font-medium text-lg">
            {language === 'fr'
              ? "Bientôt disponible ! Consultez notre calendrier pour connaître les dates de récolte de nos produits de saison."
              : "Coming soon! Check our calendar to find out the harvest dates of our seasonal products."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT: Calendar View (Takes 2 columns on lg) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden flex flex-col">
          {/* Calendar Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-stone-100 bg-stone-50/50">
            <h3 className="font-display font-bold text-xl text-stone-800">
              {language === 'fr' ? 'Juin 2026' : 'June 2026'}
            </h3>
            <div className="flex gap-2">
              <button className="p-2.5 rounded-xl bg-white border border-stone-200 hover:bg-stone-50 text-stone-600 transition-colors shadow-sm">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button className="p-2.5 rounded-xl bg-white border border-stone-200 hover:bg-stone-50 text-stone-600 transition-colors shadow-sm">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          {/* Calendar Grid */}
          <div className="p-6 flex-grow flex flex-col">
            <div className="grid grid-cols-7 gap-2 mb-3">
              {days.map(day => (
                <div key={day} className="text-center text-xs font-bold text-stone-400 uppercase tracking-wider py-2">
                  {day}
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-7 gap-2 lg:gap-3 flex-grow">
              {calendarDays.map((day, idx) => {
                const isCurrentMonth = day > 0 && day <= 30;
                const isToday = day === 13;
                const hasEvent = day === 15 || day === 22;

                return (
                  <div 
                    key={idx} 
                    className={`
                      min-h-[80px] lg:min-h-[100px] rounded-2xl p-3 border transition-all
                      ${isCurrentMonth ? 'bg-white border-stone-100' : 'bg-stone-50/50 border-transparent text-stone-300'}
                      ${isToday ? 'ring-2 ring-brand-green-500 bg-brand-green-50/30' : ''}
                      ${isCurrentMonth && !isToday ? 'hover:border-brand-green-300 hover:shadow-md cursor-pointer' : ''}
                    `}
                  >
                    <span className={`text-sm font-bold ${isToday ? 'text-brand-green-700' : (isCurrentMonth ? 'text-stone-700' : 'text-stone-300')}`}>
                      {day > 0 ? (day > 30 ? day - 30 : day) : 31 + day}
                    </span>
                    
                    {hasEvent && isCurrentMonth && (
                      <div className="mt-2 flex flex-col gap-1">
                        <div className="w-full h-1.5 rounded-full bg-rose-400 opacity-80"></div>
                        <div className="w-2/3 h-1.5 rounded-full bg-brand-green-400 opacity-80"></div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT: Events List (Takes 1 column on lg) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4 px-1">
            <h3 className="font-display font-bold text-xl text-stone-800">
              {language === 'fr' ? 'Événements à Venir' : 'Upcoming Events'}
            </h3>
            <span className="text-xs font-bold text-brand-green-600 bg-brand-green-50 px-2 py-1 rounded-lg">
              {events.length} {language === 'fr' ? 'événements' : 'events'}
            </span>
          </div>
          
          <div className="flex flex-col gap-4">
            {events.map(event => (
              <div 
                key={event.id} 
                className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 group cursor-pointer relative overflow-hidden"
              >
                {/* Decorative side accent */}
                <div className="absolute top-0 left-0 w-1.5 h-full bg-brand-green-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                
                <div className="flex justify-between items-start mb-3">
                  <span className="inline-flex items-center px-3 py-1.5 bg-stone-100 group-hover:bg-brand-green-50 text-stone-700 group-hover:text-brand-green-800 text-[11px] font-extrabold rounded-xl uppercase tracking-wide transition-colors">
                    {event.date}
                  </span>
                </div>
                
                <h4 className="font-display font-bold text-lg text-stone-900 group-hover:text-brand-green-700 transition-colors mb-2 leading-tight">
                  {event.title}
                </h4>
                
                <p className="text-sm text-stone-500 mb-5 line-clamp-2 leading-relaxed">
                  {event.description}
                </p>
                
                <div className="flex flex-col gap-2.5 text-xs text-stone-500 font-medium border-t border-stone-100 pt-4 mt-auto">
                  <div className="flex items-center gap-2.5 text-stone-600">
                    <Clock className="w-4 h-4 text-stone-400" />
                    <span>{event.time}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-stone-600">
                    <MapPin className="w-4 h-4 text-stone-400" />
                    <span>{event.location}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
