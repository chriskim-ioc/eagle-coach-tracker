from pypdf import PdfReader


def main() -> None:
    reader = PdfReader("Eagle_Info_Card_2025_template.pdf")
    fields = reader.get_fields()  # Returns None if flat/no AcroForm

    if fields:
        for name, info in fields.items():
            # '/Tx' = text field, '/Btn' = checkbox/radio, '/Ch' = dropdown
            print(f"Name: {name} | Type: {info.get('/FT')} | Value: {info.get('/V')}")

if __name__ == "__main__":
    main()