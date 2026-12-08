# Flow: Intelligent Productivity — To-Do List Application

**Course:** B.Tech 1st Year — CSE / IT (Section A8), Group 11  
**Lab:** Innovation & Design Thinking Lab (AID151) | **Session:** 2026–2027  
**Institution:** Greater Noida Institute of Technology (GNIOT), Greater Noida (Affiliated to AKTU, Lucknow)  
**Project Mentor:** Mr. Gaurav Singh (Assistant Professor, Department of Applied Sciences)

---

## Live Application
- **Deployed on Netlify:** https://teamlucidflow.netlify.app

---

## Project Overview
Tasks, reminders and progress usually live in different apps. A person writes tasks in a list, checks dates in a calendar, and uses a separate timer or music player to concentrate. Switching between these tools costs time and attention, and the next right action becomes hard to see. Plain to-do lists lack focus and progress features, while digital calendars lack task management.

**Flow** brings task planning, focused work and progress tracking into **one personalised workspace**, following a four-stage model: **Organise → Focus → Track → Personalise**. Tasks are grouped into four work contexts (**Focus, Scheduled, Whenever, Next**), a built-in focus timer protects time for important work, a daily progress panel shows what is done, and themes, accent colours and relaxing music let the user personalise the workspace.

Flow is written as a **single HTML file** (HTML5, CSS3 and JavaScript, no framework) and runs entirely in the web browser, with no server or database.

---

## Key Features
- **Today Dashboard** with greeting, date, open-task count and the Focus and Scheduled sections
- **Task management:** add a task with title, priority, date and project; four contexts — Focus, Scheduled, Whenever and Next
- **Focus Mode:** timer with 15 min, 25 min, 45 min, 1 hour, 90 min and 2 hour presets (or custom minutes), with start, pause and reset
- **Today's Progress panel:** tasks done out of total, progress bar and percentage completed
- **Mind-relaxing music panel:** five tracks, play, 10-second steps, volume, mute, loop and playback speed
- **Themes:** Light, Dark (Neon) and a manual accent-colour picker; the pointer glows in dark mode
- **Calendar view** for 2026 with scheduled tasks and 37 festival dates, plus **Projects** and a **Search** bar
- **Local storage:** tasks, projects, theme and accent colour are saved in the browser; **Export / Import data** (JSON) is provided for backup

---

## Technology Stack
Flow is a pure software project, so no hardware or pin wiring is required. The table below replaces the hardware pin mapping.

| Component | Technology | Purpose |
| :--- | :--- | :--- |
| **Application** | Single HTML file (`Flow_Neon_Animated.html`) | Interface and behaviour of Flow |
| **Languages** | `HTML5`, `CSS3`, `JavaScript` (no framework) | Structure, styling and logic |
| **Font** | `Poppins` (Google Fonts) | Only external resource loaded |
| **Storage** | Browser `localStorage` (`flow_tasks_v1`, `flow_projects_v1`) | Saves tasks, projects, theme and accent colour on the device |
| **Audio** | Browser Web Audio API + embedded track | Interface sounds and background music |
| **Server / Database** | None used | Everything runs in the browser |
| **Hosting** | `Netlify` | Online deployment; the file can also be opened directly |

---

## Navigation Map
| Section | Function |
| :--- | :--- |
| **Today** | Master view listing every task, with focus items and today's schedule |
| **Upcoming** | Tasks planned for later dates |
| **Projects** | Tasks grouped by area of work |
| **Calendar** | Year-long view of scheduled tasks and festival dates |
| **Focus** | Focus timer and session lengths |
| **Completed** | Finished tasks, most recent first |
| **Search** | Find tasks and projects |

---

## System Workflow
1. Open Flow; the **Today Dashboard** shows tasks, focus items and today's schedule.
2. **Add a task** with title, priority, date and project.
3. **Organise and work** through Today, Upcoming, Projects, Calendar and Focus.
4. On finishing a task, the **task list and progress display update**.

---

## Testing Summary
Nine functional verification cases (T1–T9) were checked against captured screens of the working app: dashboard, task contexts, scheduled task cards, daily progress, focus session lengths, focus timer, music panel, theme selector and calendar. All nine matched the expected result. A manual test in a Chromium browser also confirmed that a new task is added and survives a page reload, all views open without errors, the Dark theme persists, and no script errors appeared.

| Feature | To-do list | Digital calendar | Flow |
| :--- | :---: | :---: | :---: |
| Task organisation | Yes | Yes | Yes |
| Focus timer | No | No | Yes |
| Progress tracking | Limited | No | Yes |
| Relaxing music | No | No | Yes |
| Personalised themes | Limited | Limited | Yes |

---

## Limitations & Future Scope
- No measured user testing or automated test suite; the comparison is based on prototype features.
- Music tracks 2 to 5 are reserved for future audio files; only one track is embedded.
- No reminders, registration/login or device sync in the present prototype (single user, one browser).
- Future scope: voice commands to add tasks, optional backup and device sync, more themes and settings, smarter reminders and progress summaries, and evaluation with real users.

---

## Team Members (Group 11)
1. **Yash Kumar** (A8-2602033)
2. **Rupanjali Raj** (A8-2602377)
3. **Ashutosh Singh** (A8-2602042)
4. **Atish Tiwari** (A8-2601194)
5. **Ayush Rajan Jha** (A8-2601215)
6. **Satya Prakash Samrat** (A8-2600135)
