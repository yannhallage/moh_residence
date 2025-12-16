import { useMemo } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { ReservationWithDetails } from "@/hooks/useReservations";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface ReservationCalendarProps {
  reservations: ReservationWithDetails[];
  onEventDrop: (reservationId: string, newStart: Date, newEnd: Date) => void;
  onEventClick: (reservation: ReservationWithDetails) => void;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "Confirmée":
      return { backgroundColor: "hsl(var(--success))", borderColor: "hsl(var(--success))" };
    case "Reportée":
      return { backgroundColor: "hsl(var(--warning))", borderColor: "hsl(var(--warning))" };
    case "Annulée":
      return { backgroundColor: "hsl(var(--destructive))", borderColor: "hsl(var(--destructive))" };
    case "Prolongée":
      return { backgroundColor: "hsl(var(--info))", borderColor: "hsl(var(--info))" };
    default:
      return { backgroundColor: "hsl(var(--primary))", borderColor: "hsl(var(--primary))" };
  }
};

export function ReservationCalendar({ reservations, onEventDrop, onEventClick }: ReservationCalendarProps) {
  const events = useMemo(() => {
    return reservations.map((r) => {
      const hasExtension = (r as any).date_sortie_initiale && (r as any).date_sortie_initiale !== r.date_sortie;
      const baseTitle = `${r.clients?.nom || "Client"} - ${r.logements?.nom || "Logement"}`;
      const title = hasExtension 
        ? `${baseTitle} (Prolongé - Initial: ${format(new Date((r as any).date_sortie_initiale), "dd/MM")})`
        : baseTitle;
      
      return {
        id: r.id,
        title,
        start: r.date_entree,
        end: r.date_sortie,
        extendedProps: { reservation: r },
        ...getStatusColor(r.statut),
        textColor: "white",
      };
    });
  }, [reservations]);

  const handleEventDrop = (info: any) => {
    const { event } = info;
    const reservation = event.extendedProps.reservation as ReservationWithDetails;
    
    if (reservation.statut === "Annulée") {
      info.revert();
      return;
    }

    const newStart = event.start;
    const newEnd = event.end || new Date(newStart.getTime() + 24 * 60 * 60 * 1000);
    onEventDrop(reservation.id, newStart, newEnd);
  };

  const handleEventClick = (info: any) => {
    const reservation = info.event.extendedProps.reservation as ReservationWithDetails;
    onEventClick(reservation);
  };

  return (
    <div className="bg-card rounded-xl border border-border p-4">
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        events={events}
        editable={true}
        droppable={true}
        eventDrop={handleEventDrop}
        eventClick={handleEventClick}
        locale="fr"
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,dayGridWeek",
        }}
        buttonText={{
          today: "Aujourd'hui",
          month: "Mois",
          week: "Semaine",
        }}
        height="auto"
        eventDisplay="block"
        eventTimeFormat={{
          hour: "2-digit",
          minute: "2-digit",
          meridiem: false,
        }}
        dayMaxEvents={3}
        moreLinkText={(num) => `+${num} autres`}
      />
    </div>
  );
}
