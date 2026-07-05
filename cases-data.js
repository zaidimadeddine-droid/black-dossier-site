/* ==========================================================================
   BLACK DOSSIER — CASE DATABASE
   ==========================================================================
   This file is the single source of truth for every investigation.
   To add a new case:
     1. Create a folder under /Cases/BD-XXX/ with the five subfolders:
        photos, maps, cctv, phone_calls, audio
     2. Drop your media files inside those subfolders.
     3. Copy one of the objects below, change the id/paths/killer name.
     4. Nothing else in the website needs to change — the dashboard,
        gallery, players and validation all read from this file.

   NOTE ON LOCAL USE: this data lives in a plain JS object (not a .json
   file loaded with fetch) so the whole site can be opened directly by
   double-clicking index.html, with no local server required. If you
   later host this on a real server, feel free to migrate this into a
   real cases.json and load it with fetch() instead.
   ========================================================================== */

const CASE_DATABASE = {

  "BD-001": {
    caseId: "BD-001",
    caseName: "The Hawthorne Estate Murder",
    briefing: "Wealthy industrialist Edmund Hawthorne was found dead in his study at 23:52. The back door was forced. Nothing was reported stolen. Four suspects were on the estate that night.",
    killer: "Margaret Hawthorne",
    difficulty: "Medium",
    location: "Hawthorne Estate, Ashford County",
    dateOpened: "1926-04-11",

    photos: [
      { file: "Cases/BD-001/photos/photo_01.jpg", caption: "Living room — chair overturned near the fireplace" },
      { file: "Cases/BD-001/photos/photo_02.jpg", caption: "Study desk — a torn letter, edges burned" },
      { file: "Cases/BD-001/photos/photo_03.jpg", caption: "Back door — lock forced from the outside" },
      { file: "Cases/BD-001/photos/photo_04.jpg", caption: "Kitchen — broken glass, no sign of struggle" }
    ],

    maps: [
      { file: "Cases/BD-001/maps/crime_scene_map.jpg", caption: "Ground floor layout — Hawthorne Estate" }
    ],

    cctv: [
      { file: "Cases/BD-001/cctv/hallway_cam.mp4", poster: "Cases/BD-001/cctv/hallway_cam.jpg", caption: "Hallway camera — 23:41:07, unidentified figure passes twice" }
    ],

    phoneCalls: [
      { file: "Cases/BD-001/phone_calls/call_victim_unknown.wav", caption: "Incoming call to the victim, 21:14 — unknown number", duration: "0:08" }
    ],

    audio: [
      { file: "Cases/BD-001/audio/voicemail_receptionist.wav", caption: "Voicemail left by the estate receptionist, 20:02", duration: "0:05" }
    ]
  },

  "BD-002": {
    caseId: "BD-002",
    caseName: "Silverline Tower Incident",
    briefing: "Junior partner Daniel Osei was found unresponsive in the Silverline Tower stairwell after hours. Security logs show three badge swipes in the ten minutes before the estimated time of death.",
    killer: "Victor Lindqvist",
    difficulty: "Hard",
    location: "Silverline Tower, Financial District",
    dateOpened: "2024-09-03",

    photos: [
      { file: "Cases/BD-002/photos/photo_01.jpg", caption: "Rooftop access — a single cigarette butt, still warm" },
      { file: "Cases/BD-002/photos/photo_02.jpg", caption: "Elevator interior — fresh scratch marks near the panel" },
      { file: "Cases/BD-002/photos/photo_03.jpg", caption: "14th floor office — the safe left ajar" },
      { file: "Cases/BD-002/photos/photo_04.jpg", caption: "Parking lot — skid marks near the service entrance" }
    ],

    maps: [
      { file: "Cases/BD-002/maps/crime_scene_map.jpg", caption: "14th floor layout — Silverline Tower" }
    ],

    cctv: [
      { file: "Cases/BD-002/cctv/lobby_cam.mp4", poster: "Cases/BD-002/cctv/lobby_cam.jpg", caption: "Lobby camera — 02:14:52, badge used without matching entry log" }
    ],

    phoneCalls: [
      { file: "Cases/BD-002/phone_calls/call_suspect_partner.wav", caption: "Call between two partners, intercepted 01:58", duration: "0:07" }
    ],

    audio: [
      { file: "Cases/BD-002/audio/ambient_office_recording.wav", caption: "Ambient recording, office floor, left running overnight", duration: "0:06" }
    ]
  }

};
