import { CustomersTable } from "@/components/admin/customers-table";
import { PageHeader, SampleDataNotice } from "@/components/admin/page-header";
import { sampleCustomers } from "@/lib/admin/fixtures/insights";

export const metadata = { title: "Customers" };

export default function AdminCustomersPage() {
  return (
    <>
      <PageHeader title="Customers" description="Guests who shared their details when ordering. Phone numbers are masked." />
      <SampleDataNotice>These guests are fictional.</SampleDataNotice>
      <CustomersTable customers={sampleCustomers} />
    </>
  );
}
