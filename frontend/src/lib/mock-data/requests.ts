import type { CargoCategory, RequestPriority, RequestStatus, TransportRequest } from "@/types/request"

// [id, client, category, origin, dest, pickup, priority, status, vehicle, driver, rate, ageMin, recurring, delayed]
type RawRow = [
  string, string, CargoCategory, string, string, string, RequestPriority, RequestStatus,
  string, string, string, number, boolean, boolean,
]

const rawRows: RawRow[] = [
  ["REQ-1042", "Amul Dairy", "Perishable", "Bhiwandi", "Pune DC", "Today 14:30", "urgent", "pending", "", "", "₹22,000", 135, false, false],
  ["REQ-1041", "Reliance Retail", "Standard Dry", "Pune", "Mumbai", "Today 16:00", "standard", "pending", "", "", "₹18,500", 42, false, false],
  ["REQ-1040", "JSW Cement", "ODC", "Pune", "Nagpur", "Tomorrow 06:00", "critical", "pending", "", "", "₹41,000", 156, false, false],
  ["REQ-1039", "Zepto", "Perishable", "Pune", "Mumbai", "Today 12:00", "urgent", "pending", "", "", "₹9,800", 18, true, false],
  ["REQ-1038", "BigBasket", "Perishable", "Nashik", "Mumbai", "Today 09:00", "standard", "inprogress", "MH-14-CD-5678", "Imran Shaikh", "₹14,200", 0, false, false],
  ["REQ-1037", "CONCOR", "Standard Dry", "Pune", "JNPT", "Today 11:30", "standard", "inprogress", "MH-20-EF-9012", "Ganesh Kale", "₹28,400", 0, false, false],
  ["REQ-1036", "Blue Star Pharma", "Perishable", "Mumbai", "Pune", "Today 08:00", "critical", "inprogress", "MH-14-EG-5050", "Deepak Jadhav", "₹16,900", 0, false, true],
  ["REQ-1035", "Flipkart", "Standard Dry", "Pune", "Pimpri", "Today 15:00", "standard", "inprogress", "MH-04-GH-3344", "Anil More", "₹4,600", 0, true, false],
  ["REQ-1034", "L&T Construction", "ODC", "Mumbai", "Nashik", "Today 13:00", "urgent", "scheduled", "MH-12-AB-1234", "Ramesh Kumar", "₹33,500", 0, false, false],
  ["REQ-1033", "Amazon Logistics", "Standard Dry", "Pune", "Kharadi", "Today 16:30", "standard", "scheduled", "MH-04-ST-2233", "Ramesh Kumar", "₹5,200", 0, false, false],
  ["REQ-1032", "Tata Steel", "ODC", "Pune", "Nagpur", "Today 17:00", "urgent", "scheduled", "MH-12-WX-6677", "Suresh Patil", "₹38,000", 0, false, false],
  ["REQ-1031", "Licious", "Perishable", "Pune", "Thane", "Today 16:30", "standard", "scheduled", "MH-14-YZ-8899", "Anil More", "₹11,400", 0, false, false],
  ["REQ-1030", "DP World", "Standard Dry", "JNPT", "Nagpur", "Today 17:00", "standard", "scheduled", "MH-12-NP-5566", "Vijay Rao", "₹36,700", 0, false, false],
  ["REQ-1029", "Swiggy Instamart", "Perishable", "Pune", "Aundh", "Today 18:00", "standard", "scheduled", "MH-31-XX-7001", "Deepak Jadhav", "₹3,900", 0, true, false],
  ["REQ-1028", "DMart", "Standard Dry", "Nashik", "Pune", "Tomorrow 09:00", "standard", "scheduled", "MH-12-AB-1234", "Ramesh Kumar", "₹19,800", 0, true, false],
  ["REQ-1027", "UltraTech", "Standard Dry", "Pune", "Aurangabad", "Tomorrow 07:00", "urgent", "scheduled", "MH-12-DF-4040", "Vijay Rao", "₹24,300", 0, false, true],
  ["REQ-1026", "Maersk", "Standard Dry", "JNPT", "Pune ICD", "Yesterday 06:00", "standard", "completed", "MH-20-EF-9012", "Ganesh Kale", "₹31,200", 0, false, false],
  ["REQ-1025", "Porter", "Standard Dry", "Mumbai", "Andheri", "Yesterday 06:00", "standard", "completed", "MH-02-JK-7788", "Ganesh Kale", "₹2,800", 0, false, false],
  ["REQ-1024", "Amazon Logistics", "Standard Dry", "Pune", "Pimpri", "Yesterday 08:00", "standard", "completed", "MH-04-ST-2233", "Ramesh Kumar", "₹4,900", 0, false, false],
  ["REQ-1023", "BigBasket", "Perishable", "Nashik", "Mumbai", "Yesterday 04:00", "urgent", "completed", "MH-14-CD-5678", "Imran Shaikh", "₹13,600", 0, false, false],
  ["REQ-1022", "JSW Cement", "Standard Dry", "Mumbai", "Pune", "Yesterday 11:00", "standard", "completed", "MH-12-DF-4040", "Vijay Rao", "₹15,800", 0, false, false],
  ["REQ-1021", "Gateway Distriparks", "Hazmat", "Thane", "Surat", "Yesterday 09:00", "critical", "completed", "MH-20-FH-6060", "Farhan Khan", "₹44,100", 0, false, false],
  ["REQ-1020", "Ekart", "Standard Dry", "Pune", "Satara", "Today 17:00", "standard", "draft", "", "", "—", 0, false, false],
  ["REQ-1019", "Meesho", "Standard Dry", "Pune", "Hadapsar", "Tomorrow 10:00", "standard", "draft", "", "", "—", 0, false, false],
  ["REQ-1018", "Cold Star", "Perishable", "Pune", "Nashik", "Tomorrow 08:00", "standard", "draft", "", "", "—", 0, true, false],
  ["REQ-1017", "VRL Logistics", "Liquid", "Mumbai", "Pune", "Today 20:00", "standard", "cancelled", "", "", "₹17,200", 0, false, false],
  ["REQ-1016", "Adani Logistics", "ODC", "Nagpur", "Pune", "Yesterday 14:00", "urgent", "cancelled", "", "", "₹39,500", 0, true, false],
  ["REQ-1015", "Allcargo", "Standard Dry", "Nagpur", "Mumbai", "Today 22:00", "standard", "pending", "", "", "₹34,000", 8, false, false],
]

function toRequest([id, client, category, origin, dest, pickup, priority, status, vehicle, driver, rate, ageMin, recurring, delayed]: RawRow): TransportRequest {
  return { id, client, category, origin, dest, pickup, priority, status, vehicle, driver, rate, ageMin, recurring, delayed }
}

export const initialRequests: TransportRequest[] = rawRows.map(toRequest)
