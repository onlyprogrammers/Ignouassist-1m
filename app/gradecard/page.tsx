"use client"

import type React from "react"

import { useMemo, useRef, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { Download, Book, BookOpen, Check, ChevronsUpDown, Loader2 } from "lucide-react"
import html2canvas from "html2canvas"
import jspdf from "jspdf"
import { SlidingNavbar } from "@/components/sliding-navbar"

const PROGRAM_TYPES: { [key: string]: string[] } = {
  "1": [
    "BCA", "BCAOL", "MCA", "MCAOL", "MP", "MPB", "PGDCA", "PGDCA_NEW",
    "PGDHRM", "PGDFM", "PGDOM", "PGDMM", "PGDFMP", "MBF", "MCA_NEW"
  ],

  "2": [
    "ASSO", "BA", "BCOM", "BDP", "BSC"
  ],

  "3": [
    "ACFS", "ACISE", "ACPDM", "ACSEPD", "ACSM", "ADACM", "ADAOM", "ADTS", "BAADM", "BAAHD", "BAASK", "BAAVFX", "BACT", "BAFC", "BAFD", "BAFMP", "BAFSM", "BAGS", "BAIHA", "BAPFHMH", "BARCH", "BASKH", "BAUDH", "BAVMSME", "BBA", "BBARIL", "BBARL", "BBARS", "BBARSDL", "BBASM", "BCOMAF", "BCOMCAA", "BCOMFCA", "BED", "BEDSE", "BHM", "BIHM", "BLIS", "BLISOL", "BLS", "BMIT", "BMLT", "BMRHIT", "BNS", "BPCCHN", "BPP", "BRTT", "BSCFLAD", "BSCFMRM", "BSCFWP", "BSCFWT", "BSCHIHA", "BSCHOT", "BSCLGAD", "BSCN", "BSCRFM", "BSW", "BTAE", "BTCLEVI", "BTCM", "BTCSVI", "BTE", "BTECVI", "BTELVI", "BTME", "BTMEVI", "BTS", "BTSOL", "BTWRE", "CAFE", "CAHC", "CAHT", "CAL", "CALOL", "CAPMER", "CARH", "CBKG", "CBS", "CCDP", "CCH", "CCITSK", "CCLBL", "CCLC", "CCOMO", "CCP", "CCPD", "CCR", "CCSS", "CDCW", "CDM", "CDO", "CELL", "CEMBA", "CEMPA", "CES", "CESECP", "CESEHI", "CESEMR", "CESEVI", "CETE", "CETM", "CFAID", "CFBO", "CFDE", "CFE", "CFL", "CFLOL", "CFN", "CFNOL", "CFO", "CFS", "CFSTY", "CGAS", "CGCA", "CGDA", "CGL", "CGSL", "CHAA", "CHBCP", "CHBHC", "CHCWM", "CHET", "CHHA", "CHO", "CHR", "CIAP", "CIAT", "CIB", "CIC", "CICTAL", "CIE", "CIF", "CIG", "CIHL", "CIS", "CIT", "CITOL", "CJD", "CJL", "CKLC", "CLD", "CLGM", "CLIS", "CLISOL", "CLTA", "CMAD", "CMCHC", "CMCHN", "CNCC", "CNGOM", "CNIC", "CNIN", "CNM", "COF", "CPABN", "CPAHM", "CPAKM", "CPAKT", "CPAMP", "CPATHA", "CPDT", "CPE", "CPEL", "CPF", "CPFM", "CPHA", "CPHN", "CPISAS", "CPLT", "CPPDPT", "CPSCM", "CPSCMOL", "CPSK", "CPSL", "CPT", "CPVE", "CPY", "CRCS", "CRD", "CRDOL", "CRFF", "CRUL", "CRULOL", "CSCDM", "CSEPD", "CSI", "CSLC", "CSLCOL", "CSLF", "CSM", "CSUC", "CSUS", "CSWATT", "CSWCJS", "CSWM", "CTAO", "CTE", "CTGS", "CTPM", "CTRBS", "CTRBSOL", "CTS", "CTSOL", "CTVM", "CUL", "CULOL", "CVAA", "CVAP", "CVAS", "CVG", "CWDL", "CWED", "CWHM", "CYP", "DAFE", "DAQ", "DBPOFA", "DCBRE", "DCCN", "DCE", "DCEOL", "DCH", "DCLC", "DCLE", "DCLE(G)", "DCLEVI", "DCSVI", "DCUL", "DCYP", "DDHM", "DDT", "DECE", "DECSEMR", "DECVI", "DELED", "DELVI", "DEME", "DESD", "DEVMT", "DFPT", "DFS", "DFSTYM", "DHELS", "DHHM", "DHORT", "DIPP", "DIR", "DIRIL", "DM(ISHE)", "DME", "DMEVI", "DMLT", "DMOP", "DMT", "DNA", "DNHE", "DNHEOL", "DPE", "DPLAD", "DPVCPO", "DPVE", "DRIT", "DSCDM", "DSM", "DTG", "DTH", "DTS", "DTSOL", "DUL", "DVAPFV", "DVRMR", "DWED", "DWM", "EMBAHM", "EMBAIT", "EXMBA", "FCED", "IPHDPA", "JHM",
    "MAAE", "MAAN", "MAAPM", "MAARB", "MACSR", "MADE", "MADEOL", "MADP", "MADVS", "MAEDS", "MAEDU", "MAEMPM", "MAEOH", "MAER", "MAEVS", "MAFCS", "MAFL", "MAFRM", "MAGD", "MAGPS", "MAH", "MAHV", "MAJDM", "MAJEM", "MAJMC", "MAJMCOL", "MAJMCT", "MAJY", "MAPC", "MAPD", "MAPY", "MARD", "MARDOL", "MASA", "MASS", "MASSOL", "MATS", "MATSOL", "MAUD", "MAUS", "MAVS", "MAWGS", "MAWGSCL",
    "MBA", "MBAAVBM", "MBABFEV", "MBABM", "MBACG", "MBACN", "MBACT", "MBAEV", "MBAFM", "MBAFT", "MBAHM", "MBAIHM", "MBAITM", "MBAMAFCI", "MBAMM", "MBANIM", "MBAOL", "MBAOM", "MBARS", "MBASCMFL", "MBATEXM",
    "MCOM", "MCOMBPCG", "MCOMFT", "MCOMIDT", "MCOMMAFS", "MCOMOL",
    "MEC", "MED", "MEDSEHI", "MEDSELD", "MEDSEMR", "MEDSEVI", "MEG", "MEGOL", "MFAP", "MGPSOL", "MHA", "MHD", "MHDOL", "MIPL", "MLD", "MLIS", "MLS",
    "MPA", "MPAHVM", "MPATHA",
    "MSBOBI", "MSBOCC", "MSBOMM", "MSBOT", "MSCAEC", "MSCAS", "MSCBIBO", "MSCCAD", "MSCCFT", "MSCCHEM", "MSCCRD", "MSCDFSM", "MSCENV", "MSCFDP", "MSCFMRM", "MSCFSQM", "MSCFWT", "MSCIS", "MSCLGAD", "MSCLSC", "MSCMACS", "MSCRFM", "MSCRWEE", "MSCVMCD",
    "MSK", "MSNN", "MSO", "MSST", "MSW", "MSWC", "MSWG", "MSWP",
    "MTECHAE", "MTECHCS", "MTECHESD", "MTECHISS", "MTECHNB", "MTECHNE", "MTECHSD", "MTECHSR", "MTECHST", "MTECHTC", "MTECHTS", "MTECHVD",
    "MTM", "MTTM",
    "PDCDM",
    "PGCACP", "PGCAE", "PGCAP", "PGCAPOL", "PGCAR", "PGCBGSA", "PGCBHT", "PGCCC", "PGCCL", "PGCCL-OL", "PGCE", "PGCEDS", "PGCENC", "PGCGI", "PGCGPS", "PGCGPSOL", "PGCHI", "PGCIATIVI", "PGCINDS", "PGCIPWS", "PGCMDM", "PGCMHT", "PGCMI", "PGCML", "PGCMRR", "PGCOI", "PGCPDN", "PGCPDT", "PGCPM", "PGCPP", "PGCPPK", "PGCQM", "PGCRW", "PGCSO", "PGCSRVS", "PGCULSA",
    "PGDAB", "PGDAC", "PGDACP", "PGDAE", "PGDAML", "PGDAPP", "PGDAST", "PGDAW", "PGDBE", "PGDBLT", "PGDBP", "PGDCC", "PGDCFT", "PGDCJ", "PGDCOUN", "PGDCSR", "PGDDC", "PGDDCOL", "PGDDE", "PGDDEOL", "PGDDM", "PGDDVS", "PGDECFE", "PGDEDS", "PGDEL", "PGDEMA", "PGDEME", "PGDEML", "PGDENLW", "PGDENLW-OL", "PGDEOH", "PGDEOHOL", "PGDESD", "PGDET", "PGDFCS", "PGDFIMKT", "PGDFSQM", "PGDFSTYDM", "PGDFT", "PGDGBL(FF)", "PGDGBL(PT)", "PGDGI", "PGDGM", "PGDGPS", "PGDGPSOL", "PGDHE", "PGDHEM", "PGDHHM", "PGDHIVM", "PGDHO", "PGDIBO", "PGDICG", "PGDIDM", "PGDIDMOL", "PGDIE", "PGDIFM", "PGDIHRM", "PGDIMM", "PGDINDS", "PGDIOM", "PGDIPR", "PGDIS", "PGDISM", "PGDLAN", "PGDLPO", "PGDMCH", "PGDMD", "PGDMH", "PGDMIDI", "PGDMISHE", "PGDMRR", "PGDNLEG", "PGDNOV", "PGDPDN", "PGDPM", "PGDPPED", "PGDPSM", "PGDRBI", "PGDRD", "PGDRDOL", "PGDREPY", "PGDREPYDL", "PGDRP", "PGDSHST", "PGDSIC", "PGDSLM", "PGDSO", "PGDSS", "PGDSSOL", "PGDSW", "PGDSWT", "PGDT", "PGDTRM", "PGDUG", "PGDUPDL", "PGDVS", "PGDWGS", "PGDWI", "PGDWM",
    "PGJMC", "PGJMCOL", "PGPCSEHI", "PGPCSEMR", "PGPCSEVI", "PGPDSEHI", "PGPDSEMR", "PGPDSEVI",
    "PHDAGE", "PHDAL", "PHDAN", "PHDBC", "PHDCD", "PHDCHEM", "PHDCOM", "PHDCS", "PHDDE", "PHDDR", "PHDDV", "PHDEC", "PHDEDS", "PHDENG", "PHDES", "PHDEV", "PHDFL", "PHDFN", "PHDGDS", "PHDGEOG", "PHDGG", "PHDGPS", "PHDGY", "PHDHC", "PHDHIN", "PHDHIS", "PHDITS", "PHDJMC", "PHDLE", "PHDLIS", "PHDLS", "PHDMD", "PHDMGMT", "PHDMT", "PHDMTED", "PHDNS", "PHDPA", "PHDPC", "PHDPH", "PHDPS", "PHDPVA", "PHDRD", "PHDRPA", "PHDSK", "PHDSOC", "PHDSTAT", "PHDSW", "PHDTS", "PHDTT", "PHDUL", "PHDVE", "PHDWS",
    "SAVINI", "SSB"
  ],

  "4": [
    "BAECH", "BAEGH", "BAG", "BAHDH", "BAHIH", "BAPAH", "BAPCH", "BAPSH", "BASOH", "BAVTM", "BCOMG", "BCOMOL", "BSCANH", "BSCBCH", "BSCG", "BSWG", "BSWGOL"
  ]
};


const PROGRAM_MAP: Record<string, number> = {}

Object.entries(PROGRAM_TYPES).forEach(([key, programs]) => {
  programs.forEach((p) => {
    PROGRAM_MAP[p] = Number(key)
  })
})


const ALL_PROGRAMS = Object.values(PROGRAM_TYPES).flat()
const PROGRAM_SEARCH_INDEX = ALL_PROGRAMS.map((programCode) => ({
  programCode,
  normalizedCode: programCode.toLowerCase(),
}))

const DEMO_GRADECARD_DATA = {
  name: "AJEET",
  enrollmentno: "2200513977",
  program: "BCA",
  resultHeaders: ["COURSE", "Asgn1", "LAB1", "LAB2", "LAB3", "LAB4", "TERM END THEORY", "TERM END PRACTICAL", "STATUS"],
  resultRows: [
    ["BCS011", "80", "-", "-", "-", "-", "50", "-", "COMPLETED"],
    ["BCS012", "83", "-", "-", "-", "-", "30", "-", "NOT COMPLETED"],
    ["BCS031", "83", "-", "-", "-", "-", "50", "-", "COMPLETED"],
    ["BCSL021", "58", "-", "-", "-", "-", "-", "86", "COMPLETED"],
  ],
}

interface GradeCardData {
  name: string
  enrollmentno: string
  program: string
  resultHeaders: string[]
  resultRows: string[][]
}

// Header Component
function Header() {
  return (
    <SlidingNavbar />
  )
}

// Input Form Component
interface InputFormProps {
  onSubmit: (program: string, enrollmentNo: string, type: number) => void
  onDemoClick: () => void
  loading: boolean
}

function InputForm({ onSubmit, onDemoClick, loading }: InputFormProps) {
  const [program, setProgram] = useState("")
  const [enrollmentNo, setEnrollmentNo] = useState("")
  const [programType, setProgramType] = useState<number | null>(null)
  const [search, setSearch] = useState("")
  const [isProgrammeOpen, setIsProgrammeOpen] = useState(false)

  // Memoized filter + capped output for smoother dropdown rendering.
  const filteredPrograms = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    if (!normalizedSearch) {
      return ALL_PROGRAMS.slice(0, 120)
    }

    return PROGRAM_SEARCH_INDEX
      .filter(({ normalizedCode }) => normalizedCode.includes(normalizedSearch))
      .slice(0, 120)
      .map(({ programCode }) => programCode)
  }, [search])

  const handleProgramChange = (value: string) => {
    setProgram(value)
    setProgramType(PROGRAM_MAP[value]) // O(1)
    setIsProgrammeOpen(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (program && enrollmentNo && enrollmentNo.length === 10 && programType) {
      onSubmit(program, enrollmentNo, programType)
    }
  }

  const isValid = Boolean(program && enrollmentNo.length === 10 && programType)

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">

        {/* PROGRAMME COMBOBOX (MERGED SEARCH + SELECT) */}
        <div className="space-y-2">
          <Label htmlFor="program" className="text-base font-medium">
            Choose your Programme
          </Label>

          <Popover open={isProgrammeOpen} onOpenChange={setIsProgrammeOpen}>
            <PopoverTrigger asChild>
              <Button
                id="program"
                variant="outline"
                role="combobox"
                aria-expanded={isProgrammeOpen}
                className="h-11 w-full justify-between font-normal"
              >
                {program || "Search and choose your programme"}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-[var(--radix-popover-trigger-width)] p-0"
              align="start"
              side="bottom"
              sideOffset={4}
              avoidCollisions={false}
            >
              <Command shouldFilter={false}>
                <CommandInput
                  placeholder="Type programme code..."
                  value={search}
                  onValueChange={setSearch}
                />
                <CommandList className="max-h-[45vh]">
                  <CommandEmpty>No programme found.</CommandEmpty>
                  <CommandGroup>
                    {filteredPrograms.map((prog) => (
                      <CommandItem
                        key={prog}
                        value={prog}
                        onSelect={() => {
                          handleProgramChange(prog)
                          setSearch(prog)
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            program === prog ? "opacity-100" : "opacity-0"
                          )}
                        />
                        {prog}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        {/* ENROLLMENT INPUT */}
        <div className="space-y-2">
          <Label htmlFor="enrollment" className="text-base font-medium">
            Enrollment Number
          </Label>

          <Input
            id="enrollment"
            type="text"
            placeholder="Enter 10-digit enrollment number"
            value={enrollmentNo}
            onChange={(e) => setEnrollmentNo(e.target.value.toUpperCase())}
            maxLength={10}
            className="h-11"
          />

          {enrollmentNo.length > 0 && enrollmentNo.length < 10 && (
            <p className="text-xs text-destructive">
              Enrollment number must be 10 digits
            </p>
          )}
        </div>
      </div>

      {/* BUTTONS */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={!isValid || loading} size="lg" className="sm:flex-1">
          {loading ? "Checking..." : "Check Grade Card"}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onDemoClick}
          disabled={loading}
          className="sm:flex-1 bg-transparent"
        >
          View Demo
        </Button>
      </div>
    </form>
  )
}

// Grade Card Display Component
interface GradeCardDisplayProps {
  data: GradeCardData
}

function GradeCardDisplay({ data }: GradeCardDisplayProps) {
  const [downloadFormat, setDownloadFormat] = useState("pdf")
  const [calcType, setCalcType] = useState("t")
  const [percentage, setPercentage] = useState<string | null>(null)
  const [cgpa, setCGPA] = useState<string | null>(null)
  const gradeCardRef = useRef<HTMLDivElement>(null)

  const visibleColumnIndexes = useMemo(() => {
    return data.resultHeaders
      .map((_, columnIndex) => columnIndex)
      .filter((columnIndex) => {
        const header = data.resultHeaders[columnIndex]?.toUpperCase() || ""
        if (header.includes("COURSE") || header.includes("STATUS")) {
          return true
        }

        return data.resultRows.some((row) => {
          const value = (row[columnIndex] || "").trim()
          return value !== "" && value !== "-"
        })
      })
  }, [data.resultHeaders, data.resultRows])

  const markColumnIndexes = useMemo(() => {
    return visibleColumnIndexes
      .map((index) => ({ header: data.resultHeaders[index].toUpperCase(), index }))
      .filter(({ header }) => !header.includes("COURSE") && !header.includes("STATUS"))
  }, [data.resultHeaders, visibleColumnIndexes])

  const visibleHeaders = useMemo(() => {
    return visibleColumnIndexes.map((index) => data.resultHeaders[index])
  }, [data.resultHeaders, visibleColumnIndexes])

  const visibleRows = useMemo(() => {
    return data.resultRows.map((row) => visibleColumnIndexes.map((index) => row[index] || ""))
  }, [data.resultRows, visibleColumnIndexes])

  const statusColumnIndex = useMemo(
    () => visibleHeaders.findIndex((header) => header.toUpperCase().includes("STATUS")),
    [visibleHeaders]
  )

  const hasTheoryColumns = useMemo(() => {
    return markColumnIndexes.some(({ header }) => !header.includes("LAB") && !header.includes("PRACTICAL"))
  }, [markColumnIndexes])

  const hasPracticalColumns = useMemo(() => {
    return markColumnIndexes.some(({ header }) => header.includes("LAB") || header.includes("PRACTICAL"))
  }, [markColumnIndexes])

  const theoryColumnIndexes = useMemo(() => {
    return markColumnIndexes
      .filter(({ header }) => !header.includes("LAB") && !header.includes("PRACTICAL"))
      .map(({ index }) => index)
  }, [markColumnIndexes])

  const practicalColumnIndexes = useMemo(() => {
    return markColumnIndexes
      .filter(({ header }) => header.includes("LAB") || header.includes("PRACTICAL"))
      .map(({ index }) => index)
  }, [markColumnIndexes])

  const calculatePercentage = (type: string) => {
    let targetIndexes: number[] = []
    let total = 0
    let count = 0

    if (type === "t") {
      targetIndexes = markColumnIndexes.map(({ index }) => index)
    } else if (type === "th") {
      targetIndexes = theoryColumnIndexes
    } else if (type === "pr") {
      targetIndexes = practicalColumnIndexes
    }

    data.resultRows.forEach((row) => {
      targetIndexes.forEach((columnIndex) => {
        const value = row[columnIndex]
        const num = Number(value)
        if (!Number.isNaN(num) && value !== "") {
          total += num
          count += 1
        }
      })
    })

    const perc = count > 0 ? (total / count).toFixed(1) : "0"
    const cgpValue = (Number(perc) / (type === "t" ? 9.5 : 10)).toFixed(2)

    setPercentage(`${perc}%`)
    setCGPA(`${cgpValue} CGPA`)
    setCalcType(type)
  }

  const downloadGradeCard = async () => {
    if (!gradeCardRef.current) return

    try {
      const canvas = await html2canvas(gradeCardRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      })

      const imgData = canvas.toDataURL("image/png")

      if (downloadFormat === "pdf") {
        const rect = gradeCardRef.current.getBoundingClientRect()
        const widthMM = (rect.width / window.innerWidth) * 229
        const heightMM = (rect.height / window.innerHeight) * 297

        const pdf = new jspdf({
          orientation: "portrait",
          unit: "mm",
          format: [widthMM, heightMM],
        })

        pdf.addImage({
          imageData: imgData,
          format: "PNG",
          x: 0,
          y: 0,
          width: widthMM,
          height: heightMM,
        })
        pdf.save(`gradecard_${data.enrollmentno}.pdf`)
      } else {
        const link = document.createElement("a")
        link.href = imgData
        link.download = `gradecard_${data.enrollmentno}.png`
        link.click()
      }
    } catch (error) {
      console.error("Download error:", error)
    }
  }

  const getStatusBadge = (statusValue: string) => {
    const normalized = statusValue.trim().toUpperCase()
    const baseClassName = "inline-flex h-7 w-16 items-center justify-center rounded-md border text-xs font-semibold"

    if (normalized.includes("NOT")) {
      return {
        label: "Fail",
        className: cn(baseClassName, "border-red-200 bg-red-100 text-red-700 hover:bg-red-100"),
      }
    }

    if (normalized === "COMPLETED") {
      return {
        label: "Pass",
        className: cn(baseClassName, "border-green-200 bg-green-100 text-green-700 hover:bg-green-100"),
      }
    }

    return {
      label: statusValue || "-",
      className: cn(baseClassName, "border-border bg-muted text-muted-foreground"),
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-lg p-0 m-0">
        <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10">
          <CardTitle>Your Grade Card</CardTitle>
        </CardHeader>
        <div className="pt-6">
          <div ref={gradeCardRef} className="space-y-6 rounded-lg border border-border bg-white p-2 text-foreground">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border pb-6">
              <div>
                <h2 className="text-lg font-bold">IGNOU</h2>
                <p className="text-xs text-muted-foreground">Indira Gandhi National Open University</p>
              </div>
              <div className="text-right">
                <h3 className=" w-[max-content] text-lg font-bold">Grade Card</h3>
              </div>
            </div>

            {/* Personal Info */}
            <div className="flex gap-6 md:grid-cols-3">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Name</p>
                <p className="text-xs font-semibold">{data.name}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Enrollment No.</p>
                <p className="text-xs font-semibold">{data.enrollmentno}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Program</p>
                <p className="text-xs font-semibold">{data.program}</p>
              </div>
            </div>

            {/* Dynamic exam table based on actual headers from IGNOU */}
            {visibleHeaders.length > 0 && visibleRows.length > 0 && (
              <div>
                <h4 className="mb-4 text-lg font-semibold">Exam Results</h4>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border bg-muted/50">
                        {visibleHeaders.map((header) => (
                          <th key={header} className="px-4 py-2 text-left text-sm font-medium">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {visibleRows.map((row, rowIndex) => (
                        <tr key={`${row[0] || "row"}-${rowIndex}`} className="border-b border-border">
                          {row.map((cell, cellIndex) => (
                            <td key={`${rowIndex}-${cellIndex}`} className="px-4 py-2 text-sm">
                              {cellIndex === statusColumnIndex ? (
                                <Badge variant="outline" className={getStatusBadge(cell).className}>
                                  {getStatusBadge(cell).label}
                                </Badge>
                              ) : (
                                cell || "-"
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Download and Calculation Section */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Download className="h-5 w-5" /> Download Grade Card
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select value={downloadFormat} onValueChange={setDownloadFormat}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pdf">PDF Format</SelectItem>
                <SelectItem value="image">Image (PNG)</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={downloadGradeCard} className="w-full">
              <Download className="mr-2 h-4 w-4" />
              Download
            </Button>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Book className="h-5 w-5" /> Performance Calculator
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select value={calcType} onValueChange={calculatePercentage}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="t">Overall (All Mark Columns)</SelectItem>
                {hasTheoryColumns && <SelectItem value="th">Theory / Assignment</SelectItem>}
                {hasPracticalColumns && <SelectItem value="pr">Practical / Lab</SelectItem>}
              </SelectContent>
            </Select>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg border border-border bg-muted/50 p-4 text-center">
                <p className="text-xs font-medium text-muted-foreground">Percentage</p>
                <p className="text-2xl font-bold text-primary">{percentage || "—"}</p>
              </div>
              <div className="rounded-lg border border-border bg-muted/50 p-4 text-center">
                <p className="text-xs font-medium text-muted-foreground">CGPA</p>
                <p className="text-2xl font-bold text-primary">{cgpa || "—"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Main Home Component
export default function Home() {
  const [loading, setLoading] = useState(false)
  const [showGradeCard, setShowGradeCard] = useState(false)
  const [gradeCardData, setGradeCardData] = useState<any>(null)

  const handleFetchGradeCard = async (program: string, enrollmentNo: string, type: number) => {
    setLoading(true)

    try {
      const response = await fetch("/api/gradecard", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          program,
          enrollmentno: enrollmentNo,
          type: String(type),
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to fetch grade card")
      }

      const result = await response.json()
      const parsedData = parseGradeCardHTML(result.html)
      setGradeCardData(parsedData)
      setShowGradeCard(true)
    } catch (error) {
      console.error("Error fetching grade card:", error)
      alert("Failed to fetch grade card. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleDemoClick = () => {
    setGradeCardData(DEMO_GRADECARD_DATA)
    setShowGradeCard(true)
  }

  const parseGradeCardHTML = (html: string) => {
    const str = html.replace(/[\n\r]/g, " ")
    const parser = new DOMParser()
    const doc = parser.parseFromString(str, "text/html")
    const gradecard = {
      name: "",
      enrollmentno: "",
      program: "",
      resultHeaders: [] as string[],
      resultRows: [] as string[][],
    }

    const normalizeCellText = (text: string) => text.replace(/\s+/g, " ").trim()

    const allRows = Array.from(doc.querySelectorAll("tr"))
    for (const row of allRows) {
      const cells = Array.from(row.querySelectorAll("td, th"))
      if (cells.length < 2) continue

      for (let i = 0; i < cells.length - 1; i++) {
        const label = normalizeCellText(cells[i].textContent || "").toUpperCase()
        const value = normalizeCellText(cells[i + 1].textContent || "")
        if (!value) continue

        if (!gradecard.enrollmentno && (label.includes("ENROLMENT") || label.includes("ENROLLMENT"))) {
          gradecard.enrollmentno = value
        } else if (!gradecard.name && label === "NAME:") {
          gradecard.name = value
        } else if (!gradecard.program && (label.includes("PROGRAMME CODE") || label.includes("PROGRAM CODE"))) {
          gradecard.program = value
        }
      }
    }

    const tables = Array.from(doc.querySelectorAll("table"))
    for (const table of tables) {
      const rows = Array.from(table.querySelectorAll("tr"))
      if (rows.length === 0) continue

      for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
        const cells = Array.from(rows[rowIndex].querySelectorAll("td, th")).map((cell) =>
          normalizeCellText(cell.textContent || "")
        )
        const normalizedHeaders = cells.map((cell) => cell.toUpperCase())
        if (!normalizedHeaders.includes("COURSE") || !normalizedHeaders.includes("STATUS")) continue

        gradecard.resultHeaders = cells
        const parsedRows: string[][] = []

        for (let dataRowIndex = rowIndex + 1; dataRowIndex < rows.length; dataRowIndex++) {
          const values = Array.from(rows[dataRowIndex].querySelectorAll("td, th")).map((cell) =>
            normalizeCellText(cell.textContent || "")
          )
          if (values.length !== gradecard.resultHeaders.length) continue

          const firstCell = (values[0] || "").toUpperCase()
          if (!firstCell || firstCell.includes("NOT WITH STANDING") || firstCell.includes("NOTE")) break

          parsedRows.push(values)
        }

        if (parsedRows.length > 0) {
          gradecard.resultRows = parsedRows
          return gradecard
        }
      }
    }

    return gradecard
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <Card className="mb-8 border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10">
              <CardTitle>Enter Your Details</CardTitle>
              <CardDescription>Provide your program and enrollment number to retrieve your grade card</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <InputForm onSubmit={handleFetchGradeCard} onDemoClick={handleDemoClick} loading={loading} />
            </CardContent>
          </Card>

          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-3 text-lg text-muted-foreground">Fetching your grade card...</span>
            </div>
          )}

          {showGradeCard && gradeCardData && !loading && <GradeCardDisplay data={gradeCardData} />}
        </div>
      </main>
      <footer className="border-t border-border bg-card py-8 text-center text-sm text-muted-foreground">
        <p>© 2025 IGNOU Grade Card Portal. This is a non-official service for checking academic results.</p>
        <p className="mt-2">Note: Your personal data and results are not saved on our servers.</p>
      </footer>
    </>
  )
}
