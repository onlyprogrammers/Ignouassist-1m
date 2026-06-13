import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin
import json
import re
import time

BASE_URL = "https://webservices.ignou.ac.in/Pre-Question/"

session = requests.Session()

headers = {
    "User-Agent": "Mozilla/5.0"
}

all_courses = []


def get_soup(url):
    r = session.get(url, headers=headers, timeout=30)
    r.raise_for_status()
    return BeautifulSoup(r.text, "lxml")


def clean(text):
    return " ".join(text.split())


print("Loading main page...")

main_url = BASE_URL
soup = get_soup(main_url)

year_links = []

for a in soup.find_all("a", href=True):
    text = clean(a.get_text())
    href = urljoin(main_url, a["href"])

    if re.search(r"(June|December)\s+\d{4}", text):
        year_links.append({
            "year": text,
            "url": href
        })

print(f"Found {len(year_links)} year pages")

for year_data in year_links:

    year = year_data["year"]

    print(f"\nProcessing {year}")

    try:
        soup = get_soup(year_data["url"])

        school_links = []

        for a in soup.find_all("a", href=True):
            href = a["href"]

            if ".htm" in href.lower():
                school_links.append(
                    urljoin(year_data["url"], href)
                )

        school_links = list(set(school_links))

        for school_url in school_links:

            try:
                school_soup = get_soup(school_url)

                school_name = ""

                heading = school_soup.find(["h1", "h2", "h3"])

                if heading:
                    school_name = clean(heading.text)

                current_programme = ""

                for tag in school_soup.find_all():

                    text = clean(tag.get_text())

                    if tag.name in ["b", "strong"] and len(text) > 5:
                        current_programme = text

                    if tag.name == "a":

                        href = tag.get("href", "")

                        if href.lower().endswith(".pdf"):

                            row = tag.find_parent("tr")

                            course_code = ""
                            course_name = ""

                            if row:
                                cols = row.find_all("td")

                                if len(cols) >= 3:
                                    course_code = clean(cols[1].text)
                                    course_name = clean(cols[2].text)

                            pdf_url = urljoin(
                                school_url,
                                href
                            )

                            all_courses.append({
                                "year": year,
                                "school": school_name,
                                "programme": current_programme,
                                "course_code": course_code,
                                "course_name": course_name,
                                "pdf_url": pdf_url,
                                "pdf_filename": href.split("/")[-1]
                            })

            except Exception as e:
                print("School page error:", e)

    except Exception as e:
        print("Year page error:", e)

    time.sleep(1)

print(f"\nTotal courses: {len(all_courses)}")

with open(
    "ignou_question_papers.json",
    "w",
    encoding="utf-8"
) as f:
    json.dump(
        all_courses,
        f,
        indent=2,
        ensure_ascii=False
    )

print("Saved: ignou_question_papers.json")