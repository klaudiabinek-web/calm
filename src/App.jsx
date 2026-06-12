import "./App.css";
import paper from "./assets/paper.jpg";

import {
  useEffect,
  useRef,
  useState,
} from "react";

const STORAGE_KEY = "calm-tasks-state-v2";

const DEFAULT_TODAY_TASKS = [
  {
    id: 1,
    text: "Przygotowanie prezentacji",
    important: true,
  },
  {
    id: 2,
    text: "Odpisać na maile",
    important: false,
  },
  {
    id: 3,
    text: "Rozwiesić pranie",
    important: false,
  },
];

const DEFAULT_LATER_TASKS = [
  {
    id: 4,
    text: "Umów wizytę",
    important: false,
  },
  {
    id: 5,
    text: "Zrób zakupy",
    important: false,
  },
];

function loadSavedState() {
  try {
    const savedState =
      localStorage.getItem(STORAGE_KEY);

    if (!savedState) return null;

    return JSON.parse(savedState);
  } catch {
    return null;
  }
}

export default function App() {
  const [savedState] = useState(loadSavedState);

  const [currentTask, setCurrentTask] =
    useState(savedState?.currentTask || "");

  const [todayTasks, setTodayTasks] =
    useState(
      savedState?.todayTasks ||
        DEFAULT_TODAY_TASKS
    );

  const [laterTasks, setLaterTasks] =
    useState(
      savedState?.laterTasks ||
        DEFAULT_LATER_TASKS
    );

  const [archive, setArchive] = useState(
    savedState?.archive || []
  );

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        currentTask,
        todayTasks,
        laterTasks,
        archive,
      })
    );
  }, [
    currentTask,
    todayTasks,
    laterTasks,
    archive,
  ]);

  function toggleCurrent(taskText) {
    if (currentTask === taskText) {
      setCurrentTask("");
    } else {
      setCurrentTask(taskText);
    }
  }

  function toggleImportant(id, list, setList) {
    setList(
      list.map((task) =>
        task.id === id
          ? {
              ...task,
              important: !task.important,
            }
          : task
      )
    );
  }

  function moveTask(
    id,
    sourceList,
    setSourceList,
    targetList,
    setTargetList
  ) {
    const task = sourceList.find(
      (t) => t.id === id
    );

    setSourceList(
      sourceList.filter((t) => t.id !== id)
    );

    setTargetList([...targetList, task]);
  }

  function completeTask(
    id,
    list,
    setList
  ) {
    const task = list.find(
      (t) => t.id === id
    );

    setList(
      list.filter((t) => t.id !== id)
    );

    setArchive([...archive, task]);

    if (currentTask === task.text) {
      setCurrentTask("");
    }
  }

  function addTask(text) {
    if (!text.trim()) return;

    const newTask = {
      id: Date.now(),
      text,
      important: false,
    };

    setTodayTasks([
      ...todayTasks,
      newTask,
    ]);
  }

  return (
    <div className="viewport">
      <div className="iphone-frame">
        <div className="swipe-container">

          {/* CURRENT */}

          <section
            className="screen"
            style={{
              backgroundImage: `url(${paper})`,
            }}
          >
            <div className="current-screen">
              <div className="current-text">
                {currentTask || "breathe"}
              </div>
            </div>
          </section>

          {/* ADD */}

          <section
            className="screen"
            style={{
              backgroundImage: `url(${paper})`,
            }}
          >
            <div className="add-screen">
              <TaskInput onAdd={addTask} />
            </div>
          </section>

          {/* TODAY */}

          <section
            className="screen"
            style={{
              backgroundImage: `url(${paper})`,
            }}
          >
            <TaskList
              title="TODAY"
              tasks={todayTasks}
              onCurrent={toggleCurrent}
              currentTask={currentTask}
              onImportant={(id) =>
                toggleImportant(
                  id,
                  todayTasks,
                  setTodayTasks
                )
              }
              onMove={(id) =>
                moveTask(
                  id,
                  todayTasks,
                  setTodayTasks,
                  laterTasks,
                  setLaterTasks
                )
              }
              onDone={(id) =>
                completeTask(
                  id,
                  todayTasks,
                  setTodayTasks
                )
              }
              moveLabel="move to later"
            />
          </section>

          {/* LATER */}

          <section
            className="screen"
            style={{
              backgroundImage: `url(${paper})`,
            }}
          >
            <TaskList
              title="LATER"
              tasks={laterTasks}
              onCurrent={toggleCurrent}
              currentTask={currentTask}
              onImportant={(id) =>
                toggleImportant(
                  id,
                  laterTasks,
                  setLaterTasks
                )
              }
              onMove={(id) =>
                moveTask(
                  id,
                  laterTasks,
                  setLaterTasks,
                  todayTasks,
                  setTodayTasks
                )
              }
              onDone={(id) =>
                completeTask(
                  id,
                  laterTasks,
                  setLaterTasks
                )
              }
              moveLabel="move to today"
            />
          </section>

          {/* ARCHIVE */}

          <section
            className="screen"
            style={{
              backgroundImage: `url(${paper})`,
            }}
          >
            <div className="list-screen task-list-screen">
              <div className="section-title">
                ARCHIVE
              </div>

              <div className="tasks">
                {archive.map((task) => (
                  <div
                    key={task.id}
                    className="task archived"
                  >
                    {task.text}
                  </div>
                ))}
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}

function TaskInput({ onAdd }) {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  function handleRecord() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    const defaultLanguage = "pl-PL";

    recognition.lang =
      defaultLanguage ||
      navigator.language ||
      "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
  console.log("started");
};

recognition.onresult = (event) => {
  console.log("RESULT EVENT", event);

  const transcript =
    event.results[0][0].transcript;

  console.log("TRANSCRIPT:", transcript);

  setValue(transcript);
};

recognition.onend = () => {
  console.log("ended");

  setListening(false);
  recognitionRef.current = null;
};

recognition.onerror = (event) => {
  console.log("speech error:", event.error);

  alert("speech error: " + event.error);

  setListening(false);
  recognitionRef.current = null;
};

  

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  }

  return (
    <div className="input-wrapper">

      {!open ? (
        <button
          className="plus-button"
          onClick={() => setOpen(true)}
        >
          +
        </button>
      ) : (
        <>
          <input
            autoFocus
            placeholder="write..."
            value={value}
            onChange={(e) =>
              setValue(e.target.value)
            }
            className="task-input"
          />

          <button
            className="record-button"
            onClick={handleRecord}
          >
            {listening
              ? "listening..."
              : "record"}
          </button>

          <button
            className="save-button"
            onClick={() => {
              onAdd(value);
              setValue("");
              setOpen(false);
            }}
          >
            save
          </button>
        </>
      )}
    </div>
  );
}

function TaskList({
  title,
  tasks,
  onCurrent,
  currentTask,
  onImportant,
  onMove,
  onDone,
  moveLabel,
}) {
  
  const [openedTask, setOpenedTask] =
    useState(null);
  
  const focusTasks = tasks.filter(
  (task) => task.important
);

  const smallTasks = tasks.filter(
  (task) => !task.important
);  

const isToday = title === "TODAY";

return (
  <div className="list-screen task-list-screen">

    <div className="section-title">
      {title}
    </div>

    {isToday ? (
      <>
        <div className="focus-title">
          Focus
        </div>

        <div className="tasks focus-tasks">
          {focusTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              openedTask={openedTask}
              setOpenedTask={setOpenedTask}
              currentTask={currentTask}
              onCurrent={onCurrent}
              onImportant={onImportant}
              onMove={onMove}
              onDone={onDone}
              moveLabel={moveLabel}
            />
          ))}
        </div>

        <div className="small-title">
          Small Things
        </div>

        <div className="tasks small-tasks">
          {smallTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              openedTask={openedTask}
              setOpenedTask={setOpenedTask}
              currentTask={currentTask}
              onCurrent={onCurrent}
              onImportant={onImportant}
              onMove={onMove}
              onDone={onDone}
              moveLabel={moveLabel}
            />
          ))}
        </div>
      </>
    ) : (
      <div className="tasks later-tasks">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            openedTask={openedTask}
            setOpenedTask={setOpenedTask}
            currentTask={currentTask}
            onCurrent={onCurrent}
            onImportant={onImportant}
            onMove={onMove}
            onDone={onDone}
            moveLabel={moveLabel}
          />
        ))}
      </div>
    )}

  </div>
);
}
function TaskCard({
  task,
  openedTask,
  setOpenedTask,
  currentTask,
  onCurrent,
  onImportant,
  onMove,
  onDone,
  moveLabel,
}) {
  return (
    <div className="task-card">
      <div
        className={`task ${
          currentTask === task.text
            ? "active-task"
            : ""
        }`}
        onClick={() =>
          setOpenedTask(
            openedTask === task.id
              ? null
              : task.id
          )
        }
      >
        {task.text}
      </div>

      {openedTask === task.id && (
        <div className="task-actions">

          <button
            onClick={() =>
              onCurrent(task.text)
            }
          >
            current
          </button>

          <button
            onClick={() =>
              onImportant(task.id)
            }
          >
            focus
          </button>

          <button
            onClick={() =>
              onMove(task.id)
            }
          >
            {moveLabel}
          </button>

          <button
            onClick={() =>
              onDone(task.id)
            }
          >
            done
          </button>

        </div>
      )}
    </div>
  );
}
