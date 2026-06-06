import { useCallback, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import listPlugin from "@fullcalendar/list";
import interactionPlugin from "@fullcalendar/interaction";
import type { DatesSetArg, EventClickArg } from "@fullcalendar/core";
import type { CalendarEvent } from "@/api/types";
import type { SlotClickMeta } from "./calendarTypes";
import { Alert } from "@/components/ui/Alert";

interface AppointmentCalendarProps {
  events: CalendarEvent[];
  onDatesChange?: (start: string, end: string) => void;
  onSlotClick?: (date: Date, meta: SlotClickMeta) => void;
  /** Clinic mode: only green available slots open booking; booked slots show a hint */
  bookingMode?: "clinic" | "doctor";
  height?: string;
}

function toFcEvents(events: CalendarEvent[]) {
  return events.map((e) => ({
    title: e.title,
    start: e.start,
    end: e.end,
    backgroundColor: e.color,
    borderColor: e.color,
    extendedProps: e.extended_props ?? {},
  }));
}

function isAvailableEvent(title: string, props: Record<string, unknown>) {
  return (
    title.toLowerCase().includes("available") || props.is_available === true
  );
}

export function AppointmentCalendar({
  events,
  onDatesChange,
  onSlotClick,
  bookingMode,
  height = "calc(100vh - 220px)",
}: AppointmentCalendarProps) {
  const lastRange = useRef<{ start: string; end: string } | null>(null);
  const [slotHint, setSlotHint] = useState<string | null>(null);

  const handleDatesSet = useCallback(
    (arg: DatesSetArg) => {
      const start = arg.startStr.split("T")[0];
      const end = arg.endStr.split("T")[0];
      if (
        lastRange.current?.start === start &&
        lastRange.current?.end === end
      ) {
        return;
      }
      lastRange.current = { start, end };
      onDatesChange?.(start, end);
    },
    [onDatesChange]
  );

  const handleEventClick = useCallback(
    (info: EventClickArg) => {
      const props = info.event.extendedProps as Record<string, unknown>;
      const available = isAvailableEvent(info.event.title, props);

      if (bookingMode === "clinic") {
        if (available && onSlotClick) {
          setSlotHint(null);
          onSlotClick(info.event.start ?? new Date(), {
            isAvailable: true,
            doctorId: props.doctor_id as string | undefined,
            doctorName: props.doctor as string | undefined,
          });
        } else {
          setSlotHint(
            "This time is already booked or unavailable. Choose a green “Available” slot to schedule without calling the doctor."
          );
        }
        return;
      }

      if (available && onSlotClick) {
        onSlotClick(info.event.start ?? new Date(), { isAvailable: true });
      }
    },
    [bookingMode, onSlotClick]
  );

  const handleDateClick = useCallback(
    (info: { date: Date }) => {
      if (bookingMode === "clinic") {
        setSlotHint(
          "Open slots are shown in green. Click an “Available” block to book — no phone call needed."
        );
        return;
      }
      if (onSlotClick) {
        onSlotClick(info.date, { isAvailable: false });
      }
    },
    [bookingMode, onSlotClick]
  );

  return (
    <div className="space-y-3">
      {slotHint && (
        <Alert variant="info" onDismiss={() => setSlotHint(null)}>
          {slotHint}
        </Alert>
      )}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-card sm:p-4">
        <FullCalendar
          plugins={[
            dayGridPlugin,
            timeGridPlugin,
            listPlugin,
            interactionPlugin,
          ]}
          initialView="timeGridWeek"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay,listWeek",
          }}
          height={height}
          events={toFcEvents(events)}
          datesSet={handleDatesSet}
          eventClick={handleEventClick}
          dateClick={handleDateClick}
          selectable={bookingMode !== "clinic"}
          nowIndicator
          slotMinTime="07:00:00"
          slotMaxTime="21:00:00"
          allDaySlot={false}
          eventDisplay="block"
          dayMaxEvents={3}
        />
      </div>
    </div>
  );
}
