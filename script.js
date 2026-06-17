let startTime = 0;
    let elapsedTime = 0;
    let timerInterval;
    let running = false;
    let laps = [];

    const display = document.getElementById("display");
    const msDisplay = document.getElementById("ms");
    const startBtn = document.getElementById("startBtn");
    const lapBtn = document.getElementById("lapBtn");
    const resetBtn = document.getElementById("resetBtn");
    const lapList = document.getElementById("lapList");
    const emptyState = document.getElementById("emptyState");
    const progress = document.getElementById("progress");

    // FORMAT TIME
    function formatTime(time){

      let hours = Math.floor(time / 3600000);
      let minutes = Math.floor((time % 3600000) / 60000);
      let seconds = Math.floor((time % 60000) / 1000);
      let milliseconds = time % 1000;

      return {
        main:
          `${String(hours).padStart(2,'0')}:` +
          `${String(minutes).padStart(2,'0')}:` +
          `${String(seconds).padStart(2,'0')}`,
        ms:
          `.${String(milliseconds).padStart(3,'0')}`
      };
    }

    // UPDATE DISPLAY
    function updateDisplay(){

      const current = Date.now() - startTime + elapsedTime;

      const formatted = formatTime(current);

      display.textContent = formatted.main;
      msDisplay.textContent = formatted.ms;

      // Animated progress
      progress.style.width =
      `${(current % 60000) / 600}%`;
    }

    // START / PAUSE
    startBtn.addEventListener("click",()=>{

      if(!running){

        startTime = Date.now();

        timerInterval = setInterval(updateDisplay,10);

        running = true;

        startBtn.innerHTML =
        `<i class="fa-solid fa-pause"></i> PAUSE`;

      }else{

        clearInterval(timerInterval);

        elapsedTime += Date.now() - startTime;

        running = false;

        startBtn.innerHTML =
        `<i class="fa-solid fa-play"></i> START`;
      }

    });

    // LAP
    lapBtn.addEventListener("click",()=>{

      if(!running) return;

      const current =
      Date.now() - startTime + elapsedTime;

      laps.push(current);

      emptyState.style.display = "none";

      const item = document.createElement("div");

      item.className = "lap-item";

      item.innerHTML = `
        <strong>LAP ${laps.length}</strong>
        <span>${formatTime(current).main}${formatTime(current).ms}</span>
      `;

      lapList.prepend(item);

      updateStats();

    });

    // RESET
    resetBtn.addEventListener("click",()=>{

      clearInterval(timerInterval);

      running = false;
      startTime = 0;
      elapsedTime = 0;
      laps = [];

      display.textContent = "00:00:00";
      msDisplay.textContent = ".000";

      startBtn.innerHTML =
      `<i class="fa-solid fa-play"></i> START`;

      lapList.innerHTML = `
        <div class="empty" id="emptyState">
          NO LAPS <br>
          RECORDED YET
        </div>
      `;

      progress.style.width = "0%";

      document.getElementById("lapsCount").textContent = "0";
      document.getElementById("bestLap").textContent = "--";
      document.getElementById("worstLap").textContent = "--";
      document.getElementById("avgLap").textContent = "--";
      document.getElementById("lapBadge").textContent = "0 LAPS";

    });

    // UPDATE STATS
    function updateStats(){

      document.getElementById("lapsCount")
      .textContent = laps.length;

      document.getElementById("lapBadge")
      .textContent = `${laps.length} LAPS`;

      const lapDiffs = laps.map((lap,index)=>{

        if(index===0) return lap;

        return lap - laps[index-1];

      });

      const best = Math.min(...lapDiffs);
      const worst = Math.max(...lapDiffs);

      const avg =
      lapDiffs.reduce((a,b)=>a+b,0) /
      lapDiffs.length;

      document.getElementById("bestLap")
      .textContent =
      formatTime(best).main;

      document.getElementById("worstLap")
      .textContent =
      formatTime(worst).main;

      document.getElementById("avgLap")
      .textContent =
      formatTime(avg).main;

    }

    // DIGITAL CLOCK
    function updateClock(){

      const now = new Date();

      document.getElementById("clock")
      .textContent =
      now.toLocaleTimeString();

    }

    setInterval(updateClock,1000);
    updateClock();

    // DARK MODE TOGGLE
    const themeBtn =
    document.getElementById("themeBtn");

    themeBtn.addEventListener("click",()=>{

      document.body.classList.toggle("light");

      if(document.body.classList.contains("light")){

        themeBtn.innerHTML =
        `<i class="fa-solid fa-sun"></i>`;

      }else{

        themeBtn.innerHTML =
        `<i class="fa-solid fa-moon"></i>`;
      }

    });

    // EXPORT DATA
    document.getElementById("exportBtn")
    .addEventListener("click",()=>{

      if(laps.length === 0){

        alert("No lap data available!");
        return;
      }

      let text = "AM-X SESSION DATA\n\n";

      laps.forEach((lap,index)=>{

        text +=
        `Lap ${index+1}: `
        + formatTime(lap).main
        + formatTime(lap).ms
        + "\n";

      });

      const blob =
      new Blob([text],{type:"text/plain"});

      const a = document.createElement("a");

      a.href = URL.createObjectURL(blob);

      a.download = "AM-X-session.txt";

      a.click();

    });
