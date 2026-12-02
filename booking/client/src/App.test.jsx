import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { createStore } from "redux";
import { expect, test } from "vitest";
import App from "./App";
import rootReducer from "./reducers";

test("shows Redux state and navigates to Login, Register and Home", () => {
  const store = createStore(rootReducer);
  store.dispatch({ type: "LOGGED_IN_USER", payload: { name: "Booking user" } });
  render(<Provider store={store}><App /></Provider>);
  expect(screen.getByText(/Home Page.*Booking user/)).toBeInTheDocument();
  for (const page of ["Login", "Register", "Home"]) {
    fireEvent.click(screen.getByRole("link", { name: page }));
    expect(screen.getByText(new RegExp(`${page} Page`))).toBeInTheDocument();
  }
});
