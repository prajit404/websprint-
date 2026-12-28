package com.reliefhub.api;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.time.Instant;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;

@RestController
@RequestMapping("/api")
public class DashboardController {
    private final AtomicInteger sequence = new AtomicInteger(1042);
    private final List<FoodRequest> requests = new CopyOnWriteArrayList<>(List.of(new FoodRequest("#FR-1042", "Joseph family", 5, "Critical", "Matching", Instant.now())));

    @GetMapping("/dashboard/summary")
    public DashboardSummary summary() { return new DashboardSummary(1284, 8420, 12, 3, 184, 27, 96); }

    @GetMapping("/incidents")
    public List<Incident> incidents() { return List.of(new Incident("Flood warning", "Alappuzha, Kerala", "Critical", "Flood", "VERIFIED"), new Incident("Road blocked", "Munnar Road, Kerala", "High", "Hazard", "USER_REPORTED")); }

    @GetMapping("/relief-camps")
    public List<ReliefCamp> camps() { return List.of(new ReliefCamp("St. Mary Community Camp", "Alappuzha", 78, 250, "Good", "Active"), new ReliefCamp("Kuttanad Relief Centre", "Kuttanad", 92, 180, "Low water", "Needs supplies")); }

    @GetMapping("/food-requests") public List<FoodRequest> foodRequests() { return requests; }

    @PostMapping("/food-requests") @ResponseStatus(HttpStatus.CREATED)
    public FoodRequest createFoodRequest(@Valid @RequestBody CreateFoodRequest input) {
        FoodRequest created = new FoodRequest("#FR-" + sequence.incrementAndGet(), "New assistance request", input.getFamilySize(), input.getUrgency(), "Matching", Instant.now());
        requests.add(0, created); return created;
    }

    public static final class DashboardSummary {
        private final int familiesAssisted, mealsDistributed, activeReliefCamps, criticalIncidents, registeredRestaurants, verifiedNgos, activeVolunteers;
        public DashboardSummary(int familiesAssisted, int mealsDistributed, int activeReliefCamps, int criticalIncidents, int registeredRestaurants, int verifiedNgos, int activeVolunteers) {
            this.familiesAssisted = familiesAssisted; this.mealsDistributed = mealsDistributed; this.activeReliefCamps = activeReliefCamps; this.criticalIncidents = criticalIncidents;
            this.registeredRestaurants = registeredRestaurants; this.verifiedNgos = verifiedNgos; this.activeVolunteers = activeVolunteers;
        }
        public int getFamiliesAssisted() { return familiesAssisted; } public int getMealsDistributed() { return mealsDistributed; }
        public int getActiveReliefCamps() { return activeReliefCamps; } public int getCriticalIncidents() { return criticalIncidents; }
        public int getRegisteredRestaurants() { return registeredRestaurants; } public int getVerifiedNgos() { return verifiedNgos; } public int getActiveVolunteers() { return activeVolunteers; }
    }
    public static final class Incident {
        private final String title, place, severity, type, source;
        public Incident(String title, String place, String severity, String type, String source) { this.title = title; this.place = place; this.severity = severity; this.type = type; this.source = source; }
        public String getTitle() { return title; } public String getPlace() { return place; } public String getSeverity() { return severity; } public String getType() { return type; } public String getSource() { return source; }
    }
    public static final class ReliefCamp {
        private final String name, location, supplies, status; private final int occupancy, capacity;
        public ReliefCamp(String name, String location, int occupancy, int capacity, String supplies, String status) { this.name = name; this.location = location; this.occupancy = occupancy; this.capacity = capacity; this.supplies = supplies; this.status = status; }
        public String getName() { return name; } public String getLocation() { return location; } public int getOccupancy() { return occupancy; } public int getCapacity() { return capacity; } public String getSupplies() { return supplies; } public String getStatus() { return status; }
    }
    public static final class FoodRequest {
        private final String id, family, urgency, status; private final int people; private final Instant createdAt;
        public FoodRequest(String id, String family, int people, String urgency, String status, Instant createdAt) { this.id = id; this.family = family; this.people = people; this.urgency = urgency; this.status = status; this.createdAt = createdAt; }
        public String getId() { return id; } public String getFamily() { return family; } public int getPeople() { return people; } public String getUrgency() { return urgency; } public String getStatus() { return status; } public Instant getCreatedAt() { return createdAt; }
    }
    public static final class CreateFoodRequest {
        @Min(1) @Max(30) private int familySize; private String urgency; private String dietaryNeeds;
        public int getFamilySize() { return familySize; } public void setFamilySize(int familySize) { this.familySize = familySize; }
        public String getUrgency() { return urgency; } public void setUrgency(String urgency) { this.urgency = urgency; }
        public String getDietaryNeeds() { return dietaryNeeds; } public void setDietaryNeeds(String dietaryNeeds) { this.dietaryNeeds = dietaryNeeds; }
    }
}
