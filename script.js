let processes = [];
let pid = 1;

function addProcess() {
  const arrival = parseInt(document.getElementById('arrival').value);
  const burst = parseInt(document.getElementById('burst').value);
  const priority = parseInt(document.getElementById('priority').value);
  const queue = document.getElementById('algorithm').value === "MLQ"
    ? parseInt(document.getElementById('queue').value)
    : 0;

  processes.push({
    pid: pid++,
    arrival,
    burst,
    priority,
    queue,
    remaining: burst,
    completed: false
  });

  let table = document.getElementById('processTable');
  let row = table.insertRow();
  row.insertCell(0).innerText = pid - 1;
  row.insertCell(1).innerText = arrival;
  row.insertCell(2).innerText = burst;
  row.insertCell(3).innerText = priority;
  row.insertCell(4).innerText = queue;
}

function toggleQueueInput() {
  let alg = document.getElementById('algorithm').value;
  document.getElementById('queueLabel').style.display = alg === "MLQ" ? "inline" : "none";
  document.getElementById('queue').style.display = alg === "MLQ" ? "inline" : "none";
}

function calculate() {
  const algo = document.getElementById('algorithm').value;
  let output = "";

  if (algo === "MLQ") {
    output += "Executing Queue 1 (High Priority)\n";
    let queue1 = processes.filter(p => p.queue === 1).sort((a, b) => a.arrival - b.arrival);
    let time = 0;
    queue1.forEach(p => {
      if (time < p.arrival) time = p.arrival;
      time += p.burst;
      p.completion = time;
      p.turnaround = p.completion - p.arrival;
      p.waiting = p.turnaround - p.burst;
      output += `P${p.pid} completed at ${time}\n`;
    });

    output += "Executing Queue 2 (Low Priority)\n";
    let queue2 = processes.filter(p => p.queue === 2).sort((a, b) => a.arrival - b.arrival);
    queue2.forEach(p => {
      if (time < p.arrival) time = p.arrival;
      time += p.burst;
      p.completion = time;
      p.turnaround = p.completion - p.arrival;
      p.waiting = p.turnaround - p.burst;
      output += `P${p.pid} completed at ${time}\n`;
    });

  } else if (algo === "MLFQ") {
    let time = 0, tq1 = 4, tq2 = 8;
    let completed = 0;
    while (completed < processes.length) {
      let executed = false;
      for (let p of processes) {
        if (!p.completed && p.arrival <= time) {
          if (p.queue === 0 || p.queue === 1) {
            output += `Time ${time}: P${p.pid} in Q1\n`;
            if (p.remaining <= tq1) {
              time += p.remaining;
              p.remaining = 0;
              p.completed = true;
              p.completion = time;
              completed++;
            } else {
              time += tq1;
              p.remaining -= tq1;
              p.queue = 2;
            }
            executed = true;
          } else if (p.queue === 2) {
            output += `Time ${time}: P${p.pid} in Q2\n`;
            if (p.remaining <= tq2) {
              time += p.remaining;
              p.remaining = 0;
              p.completed = true;
              p.completion = time;
              completed++;
            } else {
              time += tq2;
              p.remaining -= tq2;
              p.queue = 3;
            }
            executed = true;
          } else if (p.queue === 3) {
            output += `Time ${time}: P${p.pid} in Q3\n`;
            time += p.remaining;
            p.remaining = 0;
            p.completed = true;
            p.completion = time;
            completed++;
            executed = true;
          }
        }
      }
      if (!executed) time++;
    }

    processes.forEach(p => {
      p.turnaround = p.completion - p.arrival;
      p.waiting = p.turnaround - p.burst;
    });
  }

  output += "\nFinal Table:\nPID  AT  BT  CT  TAT  WT  Q\n";
  processes.forEach(p => {
    output += `P${p.pid}   ${p.arrival}   ${p.burst}   ${p.completion}   ${p.turnaround}   ${p.waiting}   ${p.queue}\n`;
  });

  document.getElementById('output').innerText = output;
}
