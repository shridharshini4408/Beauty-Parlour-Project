document.addEventListener("DOMContentLoaded", function () {
  var service = document.getElementById("service_id");
  var dateInput = document.getElementById("appointment_date");
  var timeSelect = document.getElementById("time_slot");
  var message = document.getElementById("availability-message");

  if (!service || !dateInput || !timeSelect || !message) {
    return;
  }

  function loadSlots() {
    var selectedService = service.value;
    var selectedDate = dateInput.value;
    timeSelect.replaceChildren();

    if (!selectedService || !selectedDate) {
      timeSelect.add(new Option("Choose service and date first", ""));
      timeSelect.disabled = true;
      message.textContent = "Appointments are available between 10:00 am and 5:30 pm.";
      return;
    }

    timeSelect.add(new Option("Checking available times…", ""));
    timeSelect.disabled = true;
    message.textContent = "Checking availability…";

    fetch("/api/availability?service_id=" + encodeURIComponent(selectedService) +
      "&date=" + encodeURIComponent(selectedDate), {
        headers: { "Accept": "application/json" }
      })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("Availability could not be loaded.");
        }
        return response.json();
      })
      .then(function (data) {
        timeSelect.replaceChildren();
        if (!data.slots.length) {
          timeSelect.add(new Option("No times available", ""));
          message.textContent = data.error || "There are no available appointments for this date.";
          return;
        }
        timeSelect.add(new Option("Choose a time", ""));
        data.slots.forEach(function (slot) {
          var parts = slot.split(":");
          var hour = Number(parts[0]);
          var minute = parts[1];
          var label = (hour % 12 || 12) + ":" + minute + (hour < 12 ? " am" : " pm");
          timeSelect.add(new Option(label, slot));
        });
        timeSelect.disabled = false;
        message.textContent = "Choose one of the available times.";
      })
      .catch(function () {
        timeSelect.replaceChildren(new Option("Availability unavailable", ""));
        message.textContent = "We couldn't check times. Please refresh and try again.";
      });
  }

  service.addEventListener("change", loadSlots);
  dateInput.addEventListener("change", loadSlots);
  if (service.value && dateInput.value) {
    loadSlots();
  }
});
