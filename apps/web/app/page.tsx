"use client";

import { Button } from "@lanboot/ui/components/button";

function Page() {
  return (
    <div>
      <Button onClick={() => alert("Hello, World!")}>Click Me!</Button>
    </div>
  );
}

export default Page;
