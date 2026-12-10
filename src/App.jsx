
import React, { useEffect, useState } from "react";
import { api, list } from "./api";
import {
  Hotel,
  MapPin,
  CalendarDays,
  Search,
  ArrowRight,
  Sparkles,
  LogOut,
  Trash2,
  ShieldCheck,
  Compass
} from "lucide-react";

const getId = (item) =>
  item?.id ?? item?.roomId ?? item?.propertyId;

const propertyName = (item) =>
  item?.name || item?.propertyName || "Starlight Resort";

const roomName = (item) =>
  item?.roomType || item?.name || `Room ${getId(item)}`;

const pictures = [
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=85"
];

export default function App() {
  const [token, setToken] = useState(
    localStorage.getItem("starlightToken") || ""
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("starlightUser"));
    } catch {
      return null;
    }
  });

  const [page, setPage] = useState("home");
  const [properties, setProperties] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [mode, setMode] = useState("login");

  const [auth, setAuth] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [destination, setDestination] = useState("");

  const [dates, setDates] = useState({
    checkIn: "",
    checkOut: ""
  });

  const [propertyForm, setPropertyForm] = useState({
    name: "",
    city: "",
    address: "",
    description: ""
  });

  const [roomForm, setRoomForm] = useState({
    propertyId: "",
    roomType: "",
    capacity: "1",
    pricePerNight: "",
    description: ""
  });

  const [bookingForm, setBookingForm] = useState({
    roomId: "",
    checkIn: "",
    checkOut: ""
  });

  const isAdmin = user?.role === "ADMIN";
  const today = new Date();
  const todayString = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");
  const selectedBookingRoom = rooms.find((room) =>
    String(getId(room)) === String(bookingForm.roomId) && room.active !== false
  );
  const canSubmitBooking = Boolean(
    selectedBookingRoom &&
    bookingForm.checkIn >= todayString &&
    bookingForm.checkOut > bookingForm.checkIn
  );

  function flash(text, isError = false) {
    setMessage(isError ? "" : text);
    setError(isError ? text : "");
  }

  // Public property and room requests do not send JWT.
  async function load() {
    try {
      const [propertyData, roomData] = await Promise.all([
        api("/api/properties"),
        api("/api/rooms")
      ]);

      setProperties(list(propertyData));
      setRooms(list(roomData));

      if (token && user) {
        const bookingData = await api(
          isAdmin
            ? "/api/bookings"
            : `/api/bookings/user/${user.userId}`,
          { token }
        );

        setBookings(list(bookingData));
      } else {
        setBookings([]);
      }
    } catch (e) {
      flash(e.message, true);
    }
  }

  useEffect(() => {
    load();
  }, [token, user?.userId, user?.role]);

  async function submitAuth(e) {
    e.preventDefault();

    try {
      if (mode === "register") {
        await api("/api/users/register", {
          method: "POST",
          body: JSON.stringify({
            fullName: auth.name,
            email: auth.email,
            password: auth.password
          })
        });

        setMode("login");
        setAuth({
          name: "",
          email: auth.email,
          password: ""
        });

        flash("Account created. Please sign in.");
      } else {
        const data = await api("/api/users/login", {
          method: "POST",
          body: JSON.stringify({
            email: auth.email,
            password: auth.password
          })
        });

        if (!data.token) {
          throw new Error("Login response did not include a token.");
        }

        const loggedInUser = {
          userId: data.userId,
          name: data.name || data.fullName,
          email: data.email,
          role: data.role
        };

        localStorage.setItem("starlightToken", data.token);
        localStorage.setItem(
          "starlightUser",
          JSON.stringify(loggedInUser)
        );

        setToken(data.token);
        setUser(loggedInUser);
        setPage("dashboard");

        flash("Welcome to Starlight Stays.");
      }
    } catch (e) {
      flash(e.message, true);
    }
  }

  function logout() {
    localStorage.removeItem("starlightToken");
    localStorage.removeItem("starlightUser");

    setToken("");
    setUser(null);
    setPage("home");
    flash("You have signed out.");
  }

  async function save(path, data, reset) {
    try {
      await api(path, {
        token,
        method: "POST",
        body: JSON.stringify(data)
      });

      reset();
      flash("Saved successfully.");
      await load();
    } catch (e) {
      flash(e.message, true);
    }
  }

  async function remove(path) {
    if (!window.confirm("Delete this item?")) return;

    try {
      await api(path, {
        token,
        method: "DELETE"
      });

      flash("Deleted successfully.");
      await load();
    } catch (e) {
      flash(e.message, true);
    }
  }

  async function book(e) {
    e.preventDefault();

    if (!token) {
      setPage("auth");
      return;
    }

    if (!selectedBookingRoom) {
      flash("Choose an active room before booking.", true);
      return;
    }

    if (bookingForm.checkIn < todayString) {
      flash("Check-in cannot be in the past.", true);
      return;
    }

    if (!bookingForm.checkIn || !bookingForm.checkOut || bookingForm.checkOut <= bookingForm.checkIn) {
      flash("Check-out must be after check-in.", true);
      return;
    }

    try {
      await api("/api/bookings", {
        token,
        method: "POST",
        body: JSON.stringify({
          roomId: Number(bookingForm.roomId),
          checkIn: bookingForm.checkIn,
          checkOut: bookingForm.checkOut
        })
      });

      flash("Booking successful.");
      setPage("bookings");
      await load();
    } catch (e) {
      flash(e.message, true);
    }
  }

  async function cancel(bookingId) {
    if (!window.confirm("Cancel this booking?")) return;

    try {
      await api(`/api/bookings/${bookingId}/cancel`, {
        token,
        method: "PUT"
      });

      flash("Booking cancelled.");
      await load();
    } catch (e) {
      flash(e.message, true);
    }
  }

  const filteredProperties = properties.filter((property) =>
    `${propertyName(property)} ${property.city || ""} ${property.address || ""}`
      .toLowerCase()
      .includes(destination.toLowerCase())
  );

  return (
    <div>
      <header>
        <a className="brand" onClick={() => setPage("home")}>
          <b>
            ✦ STARLIGHT
            <small>STAYS & RESORTS</small>
          </b>
        </a>

        <nav>
          <button onClick={() => setPage("home")}>Home</button>
          <button onClick={() => setPage("stays")}>Explore Stays</button>

          {user && (
            <button onClick={() => setPage("bookings")}>
              My Bookings
            </button>
          )}

          {isAdmin && (
            <button onClick={() => setPage("admin")}>
              Admin
            </button>
          )}
        </nav>

        <div>
          {user ? (
            <>
              <span>{user.name || user.email} </span>
              <button className="outline" onClick={logout}>
                <LogOut size={14} /> Sign out
              </button>
            </>
          ) : (
            <button
              className="dark"
              onClick={() => {
                setMode("login");
                setPage("auth");
              }}
            >
              Sign in →
            </button>
          )}
        </div>
      </header>

      {(message || error) && (
        <div className={error ? "alert error" : "alert"}>
          {error || message}
          <button onClick={() => {
            setMessage("");
            setError("");
          }}>
            ×
          </button>
        </div>
      )}

      {page === "home" && (
        <>
          <section className="hero">
            <div className="hero-shade" />
            <div className="hero-copy">
              <p className="eyebrow">
                A MORE MEANINGFUL WAY TO STAY
              </p>

              <h1>
                Find your place
                <br />
                in the <i>extraordinary.</i>
              </h1>

              <p>
                Beautiful places. Thoughtful hospitality.
                Moments that stay with you long after the journey ends.
              </p>

              <button className="gold" onClick={() => setPage("stays")}>
                Discover our stays <ArrowRight size={15} />
              </button>
            </div>
          </section>

          <section className="search">
            <label>
              <MapPin /> DESTINATION
              <input
                placeholder="Where would you like to go?"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </label>

            <label>
              <CalendarDays /> CHECK IN
              <input
                type="date"
                value={dates.checkIn}
                onChange={(e) =>
                  setDates({ ...dates, checkIn: e.target.value })
                }
              />
            </label>

            <label>
              <CalendarDays /> CHECK OUT
              <input
                type="date"
                value={dates.checkOut}
                onChange={(e) =>
                  setDates({ ...dates, checkOut: e.target.value })
                }
              />
            </label>

            <button className="dark" onClick={() => setPage("stays")}>
              <Search size={15} /> Search
            </button>
          </section>

          <section className="wrap intro">
            <div>
              <p className="eyebrow">THE STARLIGHT EXPERIENCE</p>
              <h2>
                Stay somewhere
                <br />
                <i>that feels different.</i>
              </h2>
            </div>

            <p>
              From quiet retreats to vibrant destinations,
              every Starlight stay is an invitation to slow down,
              reconnect and experience more.
            </p>
          </section>

          <section className="wrap">
            <div className="section-title">
              <div>
                <p className="eyebrow">HANDPICKED FOR YOU</p>
                <h2>
                  Discover our <i>stays.</i>
                </h2>
              </div>

              <button className="link" onClick={() => setPage("stays")}>
                View all stays →
              </button>
            </div>

            <Cards
              items={properties.slice(0, 4)}
              rooms={rooms}
              book={openBooking}
            />
          </section>

          <section className="wrap promise">
            <div>
              <ShieldCheck />
              <h3>Stay with confidence</h3>
              <p>A smooth reservation experience from start to finish.</p>
            </div>

            <div>
              <Sparkles />
              <h3>Considered comfort</h3>
              <p>Spaces designed to help you unwind and feel at home.</p>
            </div>

            <div>
              <Compass />
              <h3>Made for discovery</h3>
              <p>Find a new favourite destination.</p>
            </div>
          </section>
        </>
      )}

      {page === "stays" && (
        <section className="wrap page">
          <p className="eyebrow">FIND YOUR ESCAPE</p>
          <h1>
            Explore <i>our stays.</i>
          </h1>

          <input
            className="search-input"
            placeholder="Search property or destination"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />

          <Cards
            items={filteredProperties}
            rooms={rooms}
            book={openBooking}
          />
        </section>
      )}

      {page === "auth" && (
        <section className="auth">
          <div className="auth-image">
            <p className="eyebrow">WELCOME TO STARLIGHT</p>
            <h2>
              Every journey deserves a <i>beautiful stay.</i>
            </h2>
          </div>

          <form onSubmit={submitAuth}>
            <p className="eyebrow">
              {mode === "login" ? "WELCOME BACK" : "JOIN OUR COMMUNITY"}
            </p>

            <h1>
              {mode === "login" ? "Sign in" : "Create account"}
            </h1>

            {mode === "register" && (
              <label>
                Full name
                <input
                  required
                  value={auth.name}
                  onChange={(e) =>
                    setAuth({ ...auth, name: e.target.value })
                  }
                />
              </label>
            )}

            <label>
              Email
              <input
                type="email"
                required
                value={auth.email}
                onChange={(e) =>
                  setAuth({ ...auth, email: e.target.value })
                }
              />
            </label>

            <label>
              Password
              <input
                type="password"
                required
                value={auth.password}
                onChange={(e) =>
                  setAuth({ ...auth, password: e.target.value })
                }
              />
            </label>

            <button className="dark wide">
              {mode === "login"
                ? "Sign in securely"
                : "Create account"}
            </button>

            <p className="switch">
              {mode === "login"
                ? "New to Starlight?"
                : "Already registered?"}

              <button
                type="button"
                onClick={() =>
                  setMode(mode === "login" ? "register" : "login")
                }
              >
                {mode === "login" ? "Create account" : "Sign in"}
              </button>
            </p>
          </form>
        </section>
      )}

      {page === "dashboard" && (
        <section className="wrap page">
          <p className="eyebrow">YOUR STARLIGHT ACCOUNT</p>

          <h1>
            Welcome, <i>{user?.name || "traveller"}.</i>
          </h1>

          <button className="dark" onClick={() => setPage("stays")}>
            Explore stays
          </button>

          <button className="outline" onClick={() => setPage("bookings")}>
            My bookings
          </button>

          {isAdmin && (
            <button className="outline" onClick={() => setPage("admin")}>
              Admin dashboard
            </button>
          )}
        </section>
      )}

      {page === "book" && (
        <section className="wrap page narrow">
          <p className="eyebrow">RESERVE YOUR STAY</p>
          <h1>
            Make it <i>memorable.</i>
          </h1>

          <form className="form" onSubmit={book}>
            <label>
              Room
              <select
                required
                value={bookingForm.roomId}
                onChange={(e) =>
                  setBookingForm({
                    ...bookingForm,
                    roomId: e.target.value
                  })
                }
              >
                <option value="">Select room</option>

                {rooms.map((room) => (
                  <option key={getId(room)} value={getId(room)}>
                    {roomName(room)} — ₹
                    {room.pricePerNight ?? room.price ?? "N/A"}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Check-in
              <input
                type="date"
                required
                min={todayString}
                value={bookingForm.checkIn}
                onChange={(e) =>
                  setBookingForm({
                    ...bookingForm,
                    checkIn: e.target.value
                  })
                }
              />
            </label>

            <label>
              Check-out
              <input
                type="date"
                required
                min={bookingForm.checkIn || todayString}
                value={bookingForm.checkOut}
                onChange={(e) =>
                  setBookingForm({
                    ...bookingForm,
                    checkOut: e.target.value
                  })
                }
              />
            </label>

            <button className="dark wide" disabled={!canSubmitBooking}>Confirm booking</button>
            {bookingForm.checkIn && bookingForm.checkOut && bookingForm.checkOut <= bookingForm.checkIn && (
              <small className="field-error">Check-out must be after check-in.</small>
            )}
          </form>
        </section>
      )}

      {page === "bookings" && (
        <section className="wrap page">
          <p className="eyebrow">YOUR JOURNEYS</p>

          <h1>
            My <i>bookings.</i>
          </h1>

          {bookings.length ? (
            bookings.map((booking) => (
              <article className="booking" key={getId(booking)}>
                <div>
                  <small>BOOKING #{getId(booking)}</small>
                  <h3>Room {booking.roomId}</h3>
                  <p>
                    {booking.checkIn} → {booking.checkOut}
                  </p>
                </div>

                <strong>
                  ₹{booking.totalAmount ?? "—"} · {booking.status}
                </strong>

                {booking.status === "CONFIRMED" && (
                  <button
                    className="outline"
                    onClick={() => cancel(getId(booking))}
                  >
                    Cancel
                  </button>
                )}
              </article>
            ))
          ) : (
            <p className="empty">No reservations yet.</p>
          )}
        </section>
      )}

      {page === "admin" && isAdmin && (
        <section className="wrap page">
          <p className="eyebrow">PROPERTY OPERATIONS</p>

          <h1>
            Admin <i>dashboard.</i>
          </h1>

          <div className="adminforms">
            <form
              className="form"
              onSubmit={(e) => {
                e.preventDefault();

                save(
                  "/api/properties",
                  propertyForm,
                  () =>
                    setPropertyForm({
                      name: "",
                      city: "",
                      address: "",
                      description: ""
                    })
                );
              }}
            >
              <h2>Add property</h2>

              <label>
                Property name
                <input
                  required
                  value={propertyForm.name}
                  onChange={(e) =>
                    setPropertyForm({
                      ...propertyForm,
                      name: e.target.value
                    })
                  }
                />
              </label>

              <label>
                City
                <input
                  required
                  value={propertyForm.city}
                  onChange={(e) =>
                    setPropertyForm({
                      ...propertyForm,
                      city: e.target.value
                    })
                  }
                />
              </label>

              <label>
                Address
                <input
                  required
                  value={propertyForm.address}
                  onChange={(e) =>
                    setPropertyForm({
                      ...propertyForm,
                      address: e.target.value
                    })
                  }
                />
              </label>

              <label>
                Description
                <textarea
                  value={propertyForm.description}
                  onChange={(e) =>
                    setPropertyForm({
                      ...propertyForm,
                      description: e.target.value
                    })
                  }
                />
              </label>

              <button className="dark wide">Save property</button>
            </form>

            <form
              className="form"
              onSubmit={(e) => {
                e.preventDefault();

                save(
                  "/api/rooms",
                  {
                    propertyId: Number(roomForm.propertyId),
                    roomType: roomForm.roomType.trim(),
                    capacity: Number(roomForm.capacity),
                    pricePerNight: Number(roomForm.pricePerNight)
                  },
                  () =>
                    setRoomForm({
                      propertyId: "",
                      roomType: "",
                      capacity: "1",
                      pricePerNight: "",
                      description: ""
                    })
                );
              }}
            >
              <h2>Add room</h2>

              <label>
                Property
                <select
                  required
                  value={roomForm.propertyId}
                  onChange={(e) =>
                    setRoomForm({
                      ...roomForm,
                      propertyId: e.target.value
                    })
                  }
                >
                  <option value="">Choose property</option>

                  {properties.map((property) => (
                    <option
                      key={getId(property)}
                      value={getId(property)}
                    >
                      {propertyName(property)}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Room type
                <input
                  required
                  value={roomForm.roomType}
                  onChange={(e) =>
                    setRoomForm({
                      ...roomForm,
                      roomType: e.target.value
                    })
                  }
                />
              </label>

              <label>
                Capacity (guests)
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={roomForm.capacity}
                  onChange={(e) =>
                    setRoomForm({
                      ...roomForm,
                      capacity: e.target.value
                    })
                  }
                />
              </label>

              <label>
                Price per night
                <input
                  type="number"
                  min="1"
                  required
                  value={roomForm.pricePerNight}
                  onChange={(e) =>
                    setRoomForm({
                      ...roomForm,
                      pricePerNight: e.target.value
                    })
                  }
                />
              </label>

              <label>
                Description
                <input
                  value={roomForm.description}
                  onChange={(e) =>
                    setRoomForm({
                      ...roomForm,
                      description: e.target.value
                    })
                  }
                />
              </label>

              <button className="dark wide">Save room</button>
            </form>
          </div>

          <h2 className="subhead">Properties</h2>

          {properties.map((property) => (
            <div className="adminrow" key={getId(property)}>
              {propertyName(property)} · {property.city || property.address}

              <button
                onClick={() =>
                  remove(`/api/properties/${getId(property)}`)
                }
              >
                <Trash2 />
              </button>
            </div>
          ))}

          <h2 className="subhead">Rooms</h2>

          {rooms.map((room) => (
            <div className="adminrow" key={getId(room)}>
              {roomName(room)} · ₹
              {room.pricePerNight ?? room.price}

              <button
                onClick={() => remove(`/api/rooms/${getId(room)}`)}
              >
                <Trash2 />
              </button>
            </div>
          ))}
        </section>
      )}

      <footer>
        <b>✦ STARLIGHT STAYS & RESORTS</b>
        <span>Thoughtful stays. Lasting memories.</span>
        <small>
          © {new Date().getFullYear()} Starlight Stays & Resorts
        </small>
      </footer>
    </div>
  );

  function openBooking(room) {
    if (!user) {
      setMode("login");
      setPage("auth");
      return;
    }

    if (!room) {
      flash("No room is available for this property yet.", true);
      return;
    }

    setBookingForm({
      roomId: String(getId(room)),
      checkIn: dates.checkIn,
      checkOut: dates.checkOut
    });

    setPage("book");
  }
}

function Cards({ items, rooms, book }) {
  const [selectedRooms, setSelectedRooms] = useState({});

  if (!items.length) {
    return (
      <div className="empty">
        <Hotel />
        <h3>No properties available yet</h3>
        <p>Admin can add properties from the dashboard.</p>
      </div>
    );
  }

  return (
    <div className="cards">
      {items.map((property, index) => {
        const propertyId = getId(property);
        const propertyRooms = rooms.filter(
          (room) => String(room.propertyId) === String(propertyId) && room.active !== false
        );
        const selectedRoom = propertyRooms.find(
          (room) => String(getId(room)) === String(selectedRooms[propertyId])
        ) || propertyRooms[0];

        return (
          <article className="card" key={propertyId || index}>
            <div className="photo">
              <img
                src={property.imageUrl || pictures[index % pictures.length]}
                alt={property.name || "Starlight property"}
              />
              <span>STARLIGHT COLLECTION</span>
            </div>

            <div className="cardbody">
              <small>
                <MapPin size={13} />
                {property.city || property.address || "Discover this destination"}
              </small>
              <h3>{property.name || property.propertyName}</h3>
              <p>
                {property.description ||
                  "A welcoming retreat with thoughtful comforts and memorable hospitality."}
              </p>

              {propertyRooms.length > 0 ? (
                <div className="room-options">
                  <label>
                    Choose a room
                    <select
                      value={getId(selectedRoom)}
                      onChange={(event) => setSelectedRooms({ ...selectedRooms, [propertyId]: event.target.value })}
                    >
                      {propertyRooms.map((room) => (
                        <option key={getId(room)} value={getId(room)}>
                          {roomName(room)} · {room.capacity || 1} guest{(room.capacity || 1) === 1 ? "" : "s"} · ₹{room.pricePerNight ?? room.price ?? "N/A"} / night
                        </option>
                      ))}
                    </select>
                  </label>
                  <button className="dark wide" onClick={() => book(selectedRoom)}>
                    Book this room
                  </button>
                </div>
              ) : (
                <p className="empty-rooms">No active rooms available at this property yet.</p>
              )}

              <div className="cardfoot">
                <span>{propertyRooms.length} room option(s)</span>
                {selectedRoom && <span>From ₹{selectedRoom.pricePerNight ?? selectedRoom.price ?? "N/A"} / night</span>}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
