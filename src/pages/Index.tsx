import React from "react";
import { useLocation } from "react-router-dom";
import ShowList from "@/components/ShowList";
import ShowDetails from "@/components/ShowDetails";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { useAuth } from "@/components/AuthProvider";
import { useShowsData } from "@/hooks/useShowsData";
import { useShowDetails } from "@/hooks/show/useShowDetails";
import { useAddShowState } from "@/hooks/show/useAddShowState";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import UpcomingEpisodes from "@/components/UpcomingEpisodes";
import { useEpisodeSchedule } from "@/hooks/show/useEpisodeSchedule";
const Index: React.FC = () => {
  const {
    user
  } = useAuth();
  const location = useLocation();
  const {
    shows,
    filteredShows,
    isLoading,
    filter,
    setFilter,
    sortBy,
    setSortBy,
    addShow,
    removeShow,
    completeCount,
    waitingCount,
    finishedCount,
    totalCount,
    refreshShows,
    toggleWatched
  } = useShowsData(user);
  const {
    selectedShow,
    isDetailsOpen,
    handleViewDetails,
    handleCloseDetails,
    handleRemoveShow,
    handleWatchedToggle,
    handleManualRefresh,
    isRefreshing
  } = useShowDetails(removeShow, toggleWatched, refreshShows);
  const {
    isAddFormOpen,
    setIsAddFormOpen,
    handleAddShow
  } = useAddShowState(addShow);
  const watchedShows = filteredShows.filter(show => show.watched);
  const unwatchedShows = filteredShows.filter(show => !show.watched);
  const schedule = useEpisodeSchedule(shows);
  return <div className="min-h-screen bg-background">
      <Header filter={filter} onFilterChange={setFilter} sortBy={sortBy} onSortChange={setSortBy} onAddShow={handleAddShow} isAddFormOpen={isAddFormOpen} setIsAddFormOpen={setIsAddFormOpen} onRefreshShows={refreshShows} showCounts={{
      total: totalCount,
      complete: completeCount,
      waiting: waitingCount,
      finished: finishedCount
    }} />

      <main className="mx-auto max-w-7xl p-6 space-y-8">
        {isLoading ? <div className="flex flex-col items-center justify-center py-12">
            <p className="text-xl">Loading shows...</p>
          </div> : <>
            <Tabs defaultValue="my-shows">
              <TabsList aria-label="Show views" className="mb-6 w-full justify-start sm:w-auto">
                <TabsTrigger value="my-shows" className="flex-1 sm:flex-none">My shows</TabsTrigger>
                <TabsTrigger value="watched" className="flex-1 sm:flex-none">Watched</TabsTrigger>
                <TabsTrigger value="upcoming" className="flex-1 sm:flex-none">Upcoming</TabsTrigger>
              </TabsList>
              <TabsContent value="my-shows"><ShowList shows={unwatchedShows} onViewDetails={handleViewDetails} finaleDates={schedule.finaleDates} /></TabsContent>
              <TabsContent value="watched"><ShowList shows={watchedShows} onViewDetails={handleViewDetails} finaleDates={schedule.finaleDates} /></TabsContent>
              <TabsContent value="upcoming"><UpcomingEpisodes groups={schedule.groups} isLoading={schedule.isLoading} hasError={schedule.hasError} onRetry={schedule.retry} onViewDetails={handleViewDetails} /></TabsContent>
            </Tabs>
          </>}
        <ShowDetails show={selectedShow} isOpen={isDetailsOpen} onClose={handleCloseDetails} onRemove={handleRemoveShow} onWatchedToggle={handleWatchedToggle} onRefresh={handleManualRefresh} isRefreshing={isRefreshing} />
      </main>

      <Footer />
    </div>;
};
export default Index;