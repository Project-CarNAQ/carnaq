import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";

export const metadata: Metadata = { title: "Credits", description: "Where the photographs on the CarNAQ site come from." };

const FILE = "https://commons.wikimedia.org/wiki/File:";
const commons = [
  ["Toyota Corolla Altis", "Toyota_Corolla_Altis_(E170)_facelift.jpg"],
  ["Honda City", "0_Honda_City_(7th_generation)_sedan.jpg"],
  ["Suzuki Alto", "The_frontview_of_Suzuki_ALTO_X_2-tone_backdoor_(HA36S)_with_optional_parts.JPG"],
  ["Toyota Yaris", "2020_Toyota_Yaris_ATIV_Sport_Premium.jpg"],
  ["Hyundai Tucson", "Hyundai_Tucson_(NX4)_1X7A0424.jpg"],
];

export default function Credits() {
  return (
    <LegalPage title="Credits">
      <p>
        The large photographs (the hero car, the road scenes, the driver and the workshop) come from{" "}
        <a href="https://unsplash.com">Unsplash</a> and are used under the{" "}
        <a href="https://unsplash.com/license">Unsplash License</a>.
      </p>
      <p>
        The photographs of the cars in the marketplace preview come from Wikimedia Commons. Each file page names its
        photographer and its Creative Commons licence:
      </p>
      <ul>
        {commons.map(([name, file]) => (
          <li key={file}>
            <a href={FILE + file}>{name}</a>
          </li>
        ))}
      </ul>
      <p>
        The 3D car is a point cloud sampled from the{" "}
        <a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept">Car Concept</a> model by
        Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, used under{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0</a>. It was converted to points
        and recoloured; only its shape is used.
      </p>
      <p>
        The platform preview shows screens from the CarNAQ prototype running on sample data. One car photograph in the owner
        dashboard screen was missing in that prototype build because of a broken image link; it shows the Honda City photograph
        above, which the later prototype uses for the same listing.
      </p>
      <p>Product names and logos shown in photographs are trademarks of their owners. CarNAQ is not affiliated with any car maker.</p>
    </LegalPage>
  );
}
