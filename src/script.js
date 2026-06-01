document.addEventListener('DOMContentLoaded', () => {
    // talksData will be populated by the Node.js script
    const talksData = window.talksData; 
    const scheduleContainer = document.getElementById('schedule');
    const categorySearchInput = document.getElementById('categorySearch');

    function formatTime(date) {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    }

    function renderSchedule(filterCategory = '') {
        scheduleContainer.innerHTML = ''; // Clear existing schedule

        let currentTime = new Date();
        currentTime.setHours(10, 0, 0, 0); // Event starts at 10:00 AM

        let talkIndex = 0;
        let lunchBreakInserted = false;
        const events = [];

        // Pre-calculate all event timings
        for (let i = 0; i < talksData.length + 1; i++) { // +1 for the lunch break
            if (i === 2 && !lunchBreakInserted) { // Insert lunch after the second talk
                events.push({
                    type: 'lunch',
                    startTime: new Date(currentTime),
                    endTime: new Date(currentTime.getTime() + 60 * 60 * 1000) // 1 hour lunch
                });
                currentTime.setTime(currentTime.getTime() + 60 * 60 * 1000); // Advance time by 1 hour
                lunchBreakInserted = true;
            }

            if (talkIndex < talksData.length) {
                events.push({
                    type: 'talk',
                    data: talksData[talkIndex],
                    startTime: new Date(currentTime),
                    endTime: new Date(currentTime.getTime() + talksData[talkIndex].duration * 60 * 1000)
                });
                currentTime.setTime(currentTime.getTime() + talksData[talkIndex].duration * 60 * 1000); // Advance time by talk duration
                talkIndex++;
            }

            // Add transition time if it's not the last talk/event
            if (i < talksData.length + (lunchBreakInserted ? 0 : 1) -1 ) { // Adjust for lunch break
                 currentTime.setTime(currentTime.getTime() + 10 * 60 * 1000); // 10 minutes transition
            }
        }
        
        // Corrected loop for rendering. Iterate through talksData to build the schedule.
        talkIndex = 0;
        currentTime = new Date();
        currentTime.setHours(10, 0, 0, 0); // Reset for rendering


        for (let i = 0; i < talksData.length; i++) {
            const talk = talksData[i];

            if (i === 2) { // Insert lunch after the second talk
                const lunchStartTime = formatTime(currentTime);
                currentTime.setTime(currentTime.getTime() + 60 * 60 * 1000); // 1 hour lunch
                const lunchEndTime = formatTime(currentTime);
                scheduleContainer.innerHTML += `
                    <div class="schedule-item lunch">
                        <div class="time">${lunchStartTime} - ${lunchEndTime}</div>
                        <h2>Lunch Break</h2>
                        <p>Enjoy a delicious lunch!</p>
                    </div>
                `;
                currentTime.setTime(currentTime.getTime() + 10 * 60 * 1000); // 10 minutes transition after lunch
            }

            const talkStartTime = formatTime(currentTime);
            currentTime.setTime(currentTime.getTime() + talk.duration * 60 * 1000);
            const talkEndTime = formatTime(currentTime);

            // Check if talk should be hidden
            const categories = talk.category.map(cat => cat.toLowerCase());
            const isHidden = filterCategory && !categories.includes(filterCategory.toLowerCase());

            scheduleContainer.innerHTML += `
                <div class="schedule-item ${isHidden ? 'hidden' : ''}" data-categories="${categories.join(',')}">
                    <div class="time">${talkStartTime} - ${talkEndTime}</div>
                    <h2>${talk.title}</h2>
                    <p class="speaker">Speaker(s): ${talk.speakers.join(', ')}</p>
                    <p class="category">
                        ${talk.category.map(cat => `<span>${cat}</span>`).join('')}
                    </p>
                    <p>${talk.description}</p>
                </div>
            `;
            // Add transition after talk if it's not the last talk
            if (i < talksData.length -1) {
                currentTime.setTime(currentTime.getTime() + 10 * 60 * 1000); // 10 minutes transition
            }
        }
    }


    categorySearchInput.addEventListener('input', (event) => {
        const searchTerm = event.target.value.trim();
        const talkItems = scheduleContainer.querySelectorAll('.schedule-item');

        talkItems.forEach(item => {
            if (item.classList.contains('lunch')) return; // Don't filter lunch
            const categories = item.dataset.categories.split(',').map(cat => cat.trim().toLowerCase());
            if (searchTerm === '' || categories.some(cat => cat.includes(searchTerm.toLowerCase()))) {
                item.classList.remove('hidden');
            } else {
                item.classList.add('hidden');
            }
        });
    });

    // Initial render of the schedule
    renderSchedule();
});