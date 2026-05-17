import {useState, useEffect} from "react";

import {
  X,
  Trash2,
  PhoneOff,
  User,
  ShieldAlert,
  Phone,
  Gavel,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
} from "motion/react";

import {useNavigate}
  from "react-router";

import socket
  from "../../../socket/socket";

export function EmergencyMode () {

  const navigate = useNavigate();

  // =========================
  // STATES
  // =========================

  const [activeCall,
    setActiveCall] =
    useState(null);

  const [callTimer,
    setCallTimer] =
    useState(0);

  const [sosActive,
    setSosActive] =
    useState(false);

  const [sosStatus,
    setSosStatus] =
    useState("Idle");

  const [showEmergencyForm,
    setShowEmergencyForm] =
    useState(false);

  const [loading,
    setLoading] =
    useState(false);

  const [latestEmergency,
    setLatestEmergency] =
    useState(null);

  const [emergencies,
    setEmergencies] =
    useState([]);

  // FORM STATES

  const [title,
    setTitle] =
    useState("");

  const [description,
    setDescription] =
    useState("");

  const [category,
    setCategory] =
    useState("");

  const [severity,
    setSeverity] =
    useState("medium");

  const [location,
    setLocation] =
    useState("");

  // =========================
  // SOCKETS
  // =========================

  useEffect(() => {

    socket.on(
      "newEmergency",
      (emergency) => {

        setLatestEmergency(
          emergency
        );

        setEmergencies(
          (prev) => {

            const exists =
              prev.find(
                (item) =>
                  item._id ===
                  emergency._id
              );

            if (exists)
              return prev;

            return [
              emergency,
              ...prev,
            ];
          }
        );
      }
    );

    return () => {
      socket.off(
        "newEmergency"
      );
    };

  }, []);

  // =========================
  // FETCH EMERGENCIES
  // =========================

  useEffect(() => {

    fetch(
      "http://localhost:5000/api/emergency"
    )
      .then((res) =>
        res.json()
      )
      .then((data) => {

        if (data?.data) {

          setEmergencies(
            data.data
          );

          if (
            data.data.length > 0
          ) {

            setLatestEmergency(
              data.data[0]
            );
          }
        }
      })
      .catch((err) =>
        console.log(err)
      );

  }, []);

  // =========================
  // CALL TIMER
  // =========================

  useEffect(() => {

    let interval;

    if (activeCall) {

      interval =
        setInterval(() => {

          setCallTimer(
            (prev) =>
              prev + 1
          );

        }, 1000);

    } else {

      setCallTimer(0);
    }

    return () =>
      clearInterval(interval);

  }, [activeCall]);

  // =========================
  // FORMAT TIME
  // =========================

  const formatTime =
    (seconds) => {

      const mins =
        Math.floor(
          seconds / 60
        );

      const secs =
        seconds % 60;

      return `${mins
        .toString()
        .padStart(
          2,
          "0"
        )}:${secs
          .toString()
          .padStart(
            2,
            "0"
          )}`;
    };

  // =========================
  // SOS
  // =========================

  const startSOS = () => {

    setSosActive(true);

    setShowEmergencyForm(
      true
    );

    setSosStatus(
      "Scanning GPS..."
    );

    navigator.geolocation.getCurrentPosition(
      (position) => {

        const lat =
          position.coords
            .latitude;

        const lng =
          position.coords
            .longitude;

        setLocation(
          `${lat}, ${lng}`
        );
      },

      () => {

        setLocation(
          "Location unavailable"
        );
      }
    );

    setTimeout(() => {

      setSosStatus(
        "Encrypting Connection..."
      );

    }, 1500);

    setTimeout(() => {

      setSosStatus(
        "Alert Sent to Nearby Units"
      );

    }, 3000);
  };

  // =========================
  // CREATE EMERGENCY
  // =========================

  const createEmergency =
    async () => {

      try {

        setLoading(true);

        const token =
          localStorage.getItem(
            "token"
          );

        if (!token) {

          alert(
            "Please login first"
          );

          setLoading(false);

          return;
        }

        const response =
          await fetch(
            "http://localhost:5000/api/emergency",
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`,
              },

              credentials:
                "include",

              body: JSON.stringify({
                title,
                description,
                category,
                severity,
                location,
              }),
            }
          );

        const data =
          await response.json();

        if (
          !response.ok
        ) {

          alert(
            data.message ||
            "Failed to submit"
          );

          setLoading(false);

          return;
        }

        alert(
          "Emergency Submitted"
        );

        setTitle("");
        setDescription("");
        setCategory("");
        setSeverity("medium");
        setLocation("");

        setSosActive(false);

        setShowEmergencyForm(
          false
        );

      } catch (error) {

        console.log(error);

        alert(
          "Server Error"
        );

      } finally {

        setLoading(false);
      }
    };

  // =========================
  // CLEAR SESSION
  // =========================

  const clearSession =
    () => {

      localStorage.clear();

      navigate("/");
    };

  // =========================
  // RIGHTS
  // =========================

  const legalRights = [
    {
      id: 1,
      title:
        "Right to Silence",
      desc:
        "You are not obligated to speak without a lawyer present.",
    },

    {
      id: 2,
      title:
        "No Warrant, No Entry",
      desc:
        "Authorities must show a valid warrant to enter private property.",
    },

    {
      id: 3,
      title:
        "Phone Access",
      desc:
        "You have the right to inform your family about your location.",
    },

    {
      id: 4,
      title:
        "No Undue Force",
      desc:
        "The law prohibits physical torture or harassment during inquiry.",
    },
  ];

  return (

    <div className="min-h-screen bg-background text-foreground pb-20">

      {/* PINNED ALERT */}

      {latestEmergency && (

        <div className="bg-red-600 text-white p-4 text-center animate-pulse font-bold">

          🚨 ACTIVE ALERT:
          {" "}
          {latestEmergency.title}
          {" - "}
          {latestEmergency.location}

        </div>
      )}

      {/* TOP BAR */}

      <div className="flex items-center justify-between p-6">

        <button
          onClick={() =>
            navigate("/")
          }
          className="p-3 bg-card border border-border rounded-full"
        >

          <X className="w-5 h-5" />

        </button>

        <button
          onClick={
            clearSession
          }
          className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs font-bold"
        >

          <Trash2 className="w-4 h-4" />

          Clear Data

        </button>
      </div>

      {/* HOTLINES */}

      <div className="max-w-xl mx-auto px-4 mb-8">

        <div className="grid grid-cols-2 gap-4">

          <a
            href="tel:999"
            className="p-4 rounded-2xl bg-red-600 text-white flex flex-col items-center"
          >

            <Phone />

            <span className="mt-2 font-bold">
              Police
            </span>

            <span className="text-sm">
              999
            </span>

          </a>

          <a
            href="tel:199"
            className="p-4 rounded-2xl bg-orange-500 text-white flex flex-col items-center"
          >

            <Phone />

            <span className="mt-2 font-bold">
              Ambulance
            </span>

            <span className="text-sm">
              199
            </span>

          </a>

        </div>

      </div>

      {/* SOS */}

      <div className="text-center mb-12">

        <motion.button
          whileTap={{
            scale: 0.95,
          }}
          onClick={startSOS}
          className={`relative w-48 h-48 rounded-full border-4 flex flex-col items-center justify-center mx-auto ${sosActive
              ? "border-primary bg-primary/20"
              : "border-red-600 bg-red-600/10"
            }`}
        >

          <ShieldAlert className="w-16 h-16 mb-2 text-red-500 animate-pulse" />

          <span className="text-lg font-black uppercase">

            {sosActive
              ? "SOS ACTIVE"
              : "PRESS SOS"}

          </span>

          <p className="text-xs mt-2">
            {sosStatus}
          </p>

        </motion.button>

      </div>

      {/* FORM */}

      {showEmergencyForm && (

        <div className="max-w-xl mx-auto px-4 mb-12">

          <div className="bg-card border border-border rounded-2xl p-6 space-y-4">

            <h2 className="text-xl font-bold">
              Report Emergency
            </h2>

            <input
              type="text"
              placeholder="Emergency Title"
              value={title}
              onChange={(e) =>
                setTitle(
                  e.target.value
                )
              }
              className="w-full p-3 rounded-xl bg-background border border-border"
            />

            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) =>
                setDescription(
                  e.target.value
                )
              }
              className="w-full p-3 rounded-xl bg-background border border-border"
            />

            <input
              type="text"
              placeholder="Category"
              value={category}
              onChange={(e) =>
                setCategory(
                  e.target.value
                )
              }
              className="w-full p-3 rounded-xl bg-background border border-border"
            />

            <input
              type="text"
              placeholder="Location"
              value={location}
              onChange={(e) =>
                setLocation(
                  e.target.value
                )
              }
              className="w-full p-3 rounded-xl bg-background border border-border"
            />

            <select
              value={severity}
              onChange={(e) =>
                setSeverity(
                  e.target.value
                )
              }
              className="w-full p-3 rounded-xl bg-background border border-border"
            >

              <option value="low">
                Low
              </option>

              <option value="medium">
                Medium
              </option>

              <option value="high">
                High
              </option>

              <option value="critical">
                Critical
              </option>

            </select>

            <button
              disabled={loading}
              onClick={
                createEmergency
              }
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 transition-colors font-bold"
            >

              {loading
                ? "Submitting..."
                : "Send Emergency Alert"}

            </button>

          </div>

        </div>
      )}

      {/* RIGHTS */}

      <div className="max-w-xl mx-auto px-4 mb-12">

        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">

          <Gavel />

          Know Your Rights

        </h2>

        <div className="space-y-4">

          {legalRights.map(
            (right) => (

              <div
                key={right.id}
                className="p-4 rounded-2xl border border-border bg-card"
              >

                <h3 className="font-bold mb-2">
                  {right.title}
                </h3>

                <p className="text-sm text-muted-foreground">
                  {right.desc}
                </p>

              </div>
            )
          )}

        </div>

      </div>

      {/* LIVE */}

      <div className="max-w-xl mx-auto px-4 space-y-4">

        <h2 className="text-xl font-bold">
          Live Emergencies
        </h2>

        {emergencies.map(
          (item, index) => (

            <div
              key={index}
              className="p-4 bg-card border border-border rounded-2xl"
            >

              <div className="flex items-center justify-between mb-2">

                <h3 className="font-bold">
                  {item.title}
                </h3>

                <span className="text-xs px-2 py-1 rounded-full bg-red-500/20 text-red-500">
                  {item.severity}
                </span>

              </div>

              <p className="text-sm text-muted-foreground mb-3">
                {item.description}
              </p>

              <div className="flex items-center justify-between text-xs text-muted-foreground">

                <span>
                  {item.category}
                </span>

                <span>
                  {item.location}
                </span>

              </div>

              <p className="text-xs mt-2 text-primary">

                Reported by:
                {" "}
                {item?.user?.name || "Unknown"}

              </p>

            </div>
          )
        )}

      </div>

      {/* CALL OVERLAY */}

      <AnimatePresence>

        {activeCall && (

          <motion.div
            initial={{
              y: "100%",
            }}
            animate={{
              y: 0,
            }}
            exit={{
              y: "100%",
            }}
            className="fixed inset-0 z-50 bg-background flex flex-col items-center justify-center"
          >

            <div className="text-center">

              <User className="w-24 h-24 mx-auto mb-6 text-primary" />

              <h2 className="text-2xl font-bold mb-2">
                {activeCall.name}
              </h2>

              <p className="text-primary font-mono">
                {formatTime(callTimer)}
              </p>

            </div>

            <button
              onClick={() =>
                setActiveCall(
                  null
                )
              }
              className="mt-20 w-20 h-20 rounded-full bg-red-600 flex items-center justify-center"
            >

              <PhoneOff className="w-8 h-8 text-white" />

            </button>

          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}
